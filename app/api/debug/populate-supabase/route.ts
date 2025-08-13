import { NextRequest, NextResponse } from 'next/server';
import { supabase, IS_MOCK_MODE } from '@/lib/supabase';
import { getJWTFromRequest } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const user = getJWTFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (IS_MOCK_MODE || !supabase) {
      return NextResponse.json({ 
        message: 'Mock mode - using local data instead of Supabase',
        mock: true 
      });
    }

    console.log('🔄 Populating Supabase with demo data...');
    
    // Sample resources data
    const sampleResources = [
      {
        user_id: user.userId,
        provider: 'aws',
        instance_id: 'i-0e4acfa45d3c8b9a2',
        name: 'Web Server Production',
        instance_type: 't3.medium',
        region: 'ap-south-1',
        state: 'running',
        hourly_inr: 12.50
      },
      {
        user_id: user.userId,
        provider: 'gcp',
        instance_id: 'gcp-vm-analytics-001',
        name: 'Analytics Engine',
        instance_type: 'n1-standard-2',
        region: 'asia-south1',
        state: 'running',
        hourly_inr: 18.75
      },
      {
        user_id: user.userId,
        provider: 'azure',
        instance_id: 'az-vm-database-001',
        name: 'Database Server',
        instance_type: 'Standard_D2s_v3',
        region: 'Central India',
        state: 'running',
        hourly_inr: 22.30
      },
      {
        user_id: user.userId,
        provider: 'aws',
        instance_id: 'i-07f8b9e2a1c3d4e5',
        name: 'Development API',
        instance_type: 'm5.large',
        region: 'ap-south-1',
        state: 'stopped',
        hourly_inr: 28.00
      }
    ];

    // Insert resources (if they don't exist)
    const { data: resourcesResult, error: resourcesError } = await supabase
      .from('resources')
      .upsert(sampleResources, { 
        onConflict: 'instance_id',
        ignoreDuplicates: true 
      })
      .select();

    if (resourcesError) {
      console.error('Resources insert error:', resourcesError);
      return NextResponse.json({ error: 'Failed to insert resources', details: resourcesError.message }, { status: 500 });
    }

    // Generate some recent metrics for the resources
    const metricsToInsert: any[] = [];
    const now = Date.now();
    
    for (let i = 0; i < 20; i++) {
      const timestamp = new Date(now - (20 - i) * 60000); // One metric per minute for last 20 minutes
      
      sampleResources.forEach(resource => {
        if (resource.state === 'running') {
          const timeVariation = Math.sin(timestamp.getTime() / 60000) * 0.3;
          
          metricsToInsert.push({
            user_id: user.userId,
            timestamp: timestamp.toISOString(),
            provider: resource.provider,
            instance_id: resource.instance_id,
            cpu: Math.max(5, Math.min(95, 35 + Math.sin(timestamp.getTime() / 120000 + i) * 25 + timeVariation * 15 + Math.random() * 10)),
            memory: Math.max(10, Math.min(90, 55 + Math.cos(timestamp.getTime() / 180000 + i) * 20 + timeVariation * 10 + Math.random() * 8)),
            network_in: Math.max(0, 40 + Math.sin(timestamp.getTime() / 90000 + i) * 30 + Math.random() * 20),
            network_out: Math.max(0, 25 + Math.cos(timestamp.getTime() / 100000 + i) * 25 + Math.random() * 15),
            cost_usd: resource.hourly_inr / 83.5, // Convert INR to USD roughly
            state: resource.state
          });
        }
      });
    }

    // Insert metrics
    const { data: metricsResult, error: metricsError } = await supabase
      .from('cloud_metrics')
      .insert(metricsToInsert)
      .select();

    if (metricsError) {
      console.error('Metrics insert error:', metricsError);
      return NextResponse.json({ error: 'Failed to insert metrics', details: metricsError.message }, { status: 500 });
    }

    console.log('✅ Supabase populated successfully');
    
    return NextResponse.json({
      success: true,
      message: 'Supabase populated with demo data',
      data: {
        resources: resourcesResult?.length || 0,
        metrics: metricsResult?.length || 0
      }
    });

  } catch (error) {
    console.error('❌ Populate Supabase error:', error);
    return NextResponse.json(
      { error: 'Failed to populate Supabase', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
