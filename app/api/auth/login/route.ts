import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcrypt';
import { supabase, IS_MOCK_MODE } from '@/lib/supabase';
import { signJWT } from '@/lib/auth';
import { mockDB } from '@/lib/mockDatabase';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required')
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = loginSchema.parse(body);

    let user;
    let hasConnections = false;

    if (IS_MOCK_MODE) {
      // Mock authentication using shared database
      console.log('🔄 Using mock authentication for development');
      console.log(`🔍 Looking for user: ${validatedData.email}`);
      
      // Debug: Show all available users
      mockDB.debugUsers();
      
      // Find user in shared mock database
      const foundUser = mockDB.findUserByEmail(validatedData.email);
      
      if (!foundUser) {
        console.log(`❌ User not found: ${validatedData.email}`);
        return NextResponse.json(
          { error: 'Invalid email or password' },
          { status: 401 }
        );
      }

      console.log(`✅ User found: ${foundUser.email} (ID: ${foundUser.id})`);
      user = foundUser;

      // Verify password with bcrypt
      console.log('🔍 Verifying password...');
      const isPasswordValid = await bcrypt.compare(validatedData.password, user.password_hash);
      console.log(`🔍 Password valid: ${isPasswordValid}`);
      
      if (!isPasswordValid) {
        console.log(`❌ Invalid password for user: ${validatedData.email}`);
        return NextResponse.json(
          { error: 'Invalid email or password' },
          { status: 401 }
        );
      }

      console.log(`✅ Login successful for: ${user.email}`);
      
      // Mock cloud connections check (only Ravi has connections for demo)
      hasConnections = user.id === '1';
      
    } else {
      // Real Supabase authentication
      const { data: userData, error } = await supabase!
        .from('users')
        .select('id, name, email, password_hash, company, role, twofa_enabled')
        .eq('email', validatedData.email)
        .single();

      if (error || !userData) {
        return NextResponse.json(
          { error: 'Invalid email or password' },
          { status: 401 }
        );
      }

      user = userData;

      // Verify password with bcrypt
      const isPasswordValid = await bcrypt.compare(validatedData.password, user.password_hash);
      
      if (!isPasswordValid) {
        return NextResponse.json(
          { error: 'Invalid email or password' },
          { status: 401 }
        );
      }

      // Check if user has cloud connections
      const { data: connections } = await supabase!
        .from('cloud_connections')
        .select('provider')
        .eq('user_id', user.id);

      hasConnections = !!(connections && connections.length > 0);
    }

    // Generate JWT token
    const token = signJWT({
      userId: user.id,
      email: user.email,
      role: user.role
    });

    // Determine redirect path
    let redirectTo = '/dashboard';
    if (!hasConnections) {
      redirectTo = '/connect';
    } else if (!user.twofa_enabled) {
      redirectTo = '/2fa/setup';
    }

    // Create response
    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        company: user.company,
        role: user.role,
        twofa_enabled: user.twofa_enabled
      },
      redirectTo
    });

    // Set HTTP-only cookie
    response.cookies.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: '/'
    });

    return response;

  } catch (error) {
    console.error('❌ Login error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid data', issues: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Login failed' },
      { status: 500 }
    );
  }
}
