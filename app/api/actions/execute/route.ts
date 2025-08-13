import { NextRequest, NextResponse } from 'next/server';
import { supabase, IS_MOCK_MODE } from '@/lib/supabase';
import { getJWTFromRequest } from '@/lib/auth';
import { authenticator } from 'otplib';
import { z } from 'zod';
import { mockDB } from '@/lib/mockDatabase';

const executeActionSchema = z.object({
  action_type: z.enum(['stop', 'terminate', 'downsize']),
  instance_id: z.string().min(1, 'Instance ID is required'),
  provider: z.enum(['aws', 'gcp', 'azure']),
  new_type: z.string().optional(),
  otp_code: z.string().length(6, 'OTP must be 6 digits')
});

export async function POST(request: NextRequest) {
  try {
    const user = getJWTFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = executeActionSchema.parse(body);

    // Get user's 2FA status and secret
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('twofa_enabled, twofa_secret')
      .eq('id', user.userId)
      .single();

    if (userError || !userData) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Verify 2FA if enabled
    let otpVerified = false;
    if (userData.twofa_enabled) {
      if (!userData.twofa_secret) {
        return NextResponse.json(
          { error: '2FA secret not found' },
          { status: 400 }
        );
      }

      otpVerified = authenticator.verify({
        token: validatedData.otp_code,
        secret: userData.twofa_secret
      });

      if (!otpVerified) {
        return NextResponse.json(
          { error: 'Invalid OTP code' },
          { status: 400 }
        );
      }
    } else {
      // Redirect to 2FA setup if not enabled
      return NextResponse.json(
        { error: '2FA setup required', redirectTo: '/2fa/setup' },
        { status: 403 }
      );
    }

    // Get current resource state
    const { data: resource, error: resourceError } = await supabase
      .from('resources')
      .select('*')
      .eq('user_id', user.userId)
      .eq('instance_id', validatedData.instance_id)
      .single();

    if (resourceError || !resource) {
      return NextResponse.json(
        { error: 'Resource not found' },
        { status: 404 }
      );
    }

    // Execute the action
    let updatedResource: any = {};
    let estimatedSavingsMonth = 0;

    switch (validatedData.action_type) {
      case 'stop':
      case 'terminate':
        updatedResource = {
          state: validatedData.action_type === 'stop' ? 'stopped' : 'terminated'
        };
        estimatedSavingsMonth = resource.hourly_inr * 24 * 30; // Full savings
        break;
      
      case 'downsize':
        if (!validatedData.new_type) {
          return NextResponse.json(
            { error: 'New instance type required for downsize' },
            { status: 400 }
          );
        }
        
        // Calculate new cost (simplified - in real world, this would be a lookup table)
        const costReduction = getInstanceTypeCostReduction(resource.instance_type, validatedData.new_type);
        const newHourlyCost = resource.hourly_inr * (1 - costReduction);
        
        updatedResource = {
          instance_type: validatedData.new_type,
          hourly_inr: newHourlyCost
        };
        estimatedSavingsMonth = (resource.hourly_inr - newHourlyCost) * 24 * 30;
        break;
    }

    // Update resource in database
    const { error: updateError } = await supabase
      .from('resources')
      .update(updatedResource)
      .eq('id', resource.id);

    if (updateError) {
      console.error('❌ Failed to update resource:', updateError);
      return NextResponse.json(
        { error: 'Failed to execute action' },
        { status: 500 }
      );
    }

    // Log the action
    const { error: logError } = await supabase
      .from('actions_log')
      .insert({
        user_id: user.userId,
        action_type: validatedData.action_type,
        provider: validatedData.provider,
        instance_id: validatedData.instance_id,
        previous_type: resource.instance_type,
        new_type: validatedData.new_type || null,
        otp_verified: otpVerified,
        requested_at: new Date().toISOString(),
        executed_at: new Date().toISOString()
      });

    if (logError) {
      console.warn('⚠️ Failed to log action:', logError);
    }

    // Add to recent actions for UI display
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/actions/recent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${request.headers.get('authorization')?.replace('Bearer ', '')}`
        },
        body: JSON.stringify({
          action: validatedData.action_type,
          resourceName: resource.name,
          instanceId: validatedData.instance_id,
          provider: validatedData.provider,
          status: 'success',
          savings: Math.round(estimatedSavingsMonth),
          description: `${validatedData.action_type.charAt(0).toUpperCase() + validatedData.action_type.slice(1)} ${resource.name} (${validatedData.instance_id})`
        })
      });
    } catch (recentActionError) {
      console.warn('⚠️ Failed to add recent action:', recentActionError);
    }

    // Generate synthetic metric to reflect the change
    if (validatedData.action_type !== 'terminate') {
      const syntheticMetric = {
        user_id: user.userId,
        timestamp: new Date().toISOString(),
        provider: validatedData.provider,
        instance_id: validatedData.instance_id,
        cpu: validatedData.action_type === 'stop' ? 0 : Math.random() * 60 + 20,
        memory: validatedData.action_type === 'stop' ? 0 : Math.random() * 60 + 30,
        network_in: validatedData.action_type === 'stop' ? 0 : Math.random() * 100 + 50,
        network_out: validatedData.action_type === 'stop' ? 0 : Math.random() * 80 + 40,
        cost_inr: validatedData.action_type === 'stop' ? 0 : (updatedResource.hourly_inr || resource.hourly_inr) * (5/3600),
        state: updatedResource.state || 'running'
      };

      await supabase
        .from('cloud_metrics')
        .insert(syntheticMetric);
    }

    return NextResponse.json({
      success: true,
      action_type: validatedData.action_type,
      instance_id: validatedData.instance_id,
      estimated_savings_month: Math.round(estimatedSavingsMonth),
      message: `${validatedData.action_type.charAt(0).toUpperCase() + validatedData.action_type.slice(1)} action executed successfully`,
      executed_at: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Action execution error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid data', issues: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to execute action' },
      { status: 500 }
    );
  }
}

function getInstanceTypeCostReduction(currentType: string, newType: string): number {
  // Simplified cost reduction mapping
  const reductions: Record<string, Record<string, number>> = {
    'm5.large': { 't3.medium': 0.55, 't3.small': 0.75 },
    't3.large': { 't3.medium': 0.5, 't3.small': 0.75 },
    'n2-standard-4': { 'e2-standard-2': 0.6, 'e2-micro': 0.9 },
    'Standard_D2s_v3': { 'Standard_B2s': 0.45, 'Standard_B1s': 0.8 }
  };

  return reductions[currentType]?.[newType] || 0.3; // Default 30% reduction
}
