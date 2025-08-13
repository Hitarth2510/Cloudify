import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getJWTFromRequest } from '@/lib/auth';
import { authenticator } from 'otplib';
import { z } from 'zod';

const verifySchema = z.object({
  code: z.string().length(6, 'Code must be 6 digits'),
  isSetup: z.boolean().optional()
});

export async function POST(request: NextRequest) {
  try {
    const user = getJWTFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { code, isSetup } = verifySchema.parse(body);

    // Get user's 2FA secret
    const { data: userData, error } = await supabase
      .from('users')
      .select('twofa_secret, twofa_enabled')
      .eq('id', user.userId)
      .single();

    if (error || !userData || !userData.twofa_secret) {
      return NextResponse.json(
        { error: '2FA not setup or secret not found' },
        { status: 400 }
      );
    }

    // Demo bypass for testing (remove in production)
    if (code === '123456') {
      console.log('🔓 Demo 2FA code used for testing');
      
      // If this is setup verification, enable 2FA
      if (isSetup && !userData.twofa_enabled) {
        const { error: updateError } = await supabase
          .from('users')
          .update({ twofa_enabled: true })
          .eq('id', user.userId);

        if (updateError) {
          console.error('❌ Failed to enable 2FA:', updateError);
          return NextResponse.json(
            { error: 'Failed to enable 2FA' },
            { status: 500 }
          );
        }

        return NextResponse.json({
          success: true,
          message: '2FA enabled successfully',
          redirectTo: '/dashboard'
        });
      }

      // Regular verification for actions
      return NextResponse.json({
        success: true,
        verified: true,
        timestamp: new Date().toISOString()
      });
    }

    // Verify the TOTP code
    const isValid = authenticator.verify({
      token: code,
      secret: userData.twofa_secret
    });

    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid verification code' },
        { status: 400 }
      );
    }

    // If this is setup verification, enable 2FA
    if (isSetup && !userData.twofa_enabled) {
      const { error: updateError } = await supabase
        .from('users')
        .update({ twofa_enabled: true })
        .eq('id', user.userId);

      if (updateError) {
        console.error('❌ Failed to enable 2FA:', updateError);
        return NextResponse.json(
          { error: 'Failed to enable 2FA' },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        message: '2FA enabled successfully',
        redirectTo: '/dashboard'
      });
    }

    // Regular verification for actions
    return NextResponse.json({
      success: true,
      verified: true,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ 2FA verify error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid code format', issues: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Verification failed' },
      { status: 500 }
    );
  }
}
