import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getJWTFromRequest } from '@/lib/auth';
import { authenticator } from 'otplib';
import QRCode from 'qrcode';

export async function POST(request: NextRequest) {
  try {
    const user = getJWTFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Generate TOTP secret
    const secret = authenticator.generateSecret();
    
    // Create otpauth URL for QR code
    const otpauthUrl = authenticator.keyuri(
      user.email,
      'Cloudify',
      secret
    );

    // Generate QR code as base64 image
    const qrCodeUrl = await QRCode.toDataURL(otpauthUrl);

    // Store secret temporarily (will be confirmed when verified)
    const { error } = await supabase
      .from('users')
      .update({ twofa_secret: secret })
      .eq('id', user.userId);

    if (error) {
      console.error('❌ Failed to store 2FA secret:', error);
      return NextResponse.json(
        { error: 'Failed to setup 2FA' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      secret,
      qrCodeUrl,
      manualEntryKey: secret,
      instructions: 'Scan the QR code with your authenticator app or manually enter the key'
    });

  } catch (error) {
    console.error('❌ 2FA setup error:', error);
    return NextResponse.json(
      { error: 'Failed to setup 2FA' },
      { status: 500 }
    );
  }
}
