import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcrypt';
import { supabase, IS_MOCK_MODE } from '@/lib/supabase';
import { signJWT } from '@/lib/auth';
import { mockDB } from '@/lib/mockDatabase';
import { z } from 'zod';

const signupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  company: z.string().optional(),
  role: z.enum(['devops', 'finance', 'admin']).default('devops')
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = signupSchema.parse(body);

    if (IS_MOCK_MODE) {
      // Mock signup using shared database
      console.log('🔄 Using mock signup for development');

      // Check if user already exists in mock database
      const existingUser = mockDB.findUserByEmail(validatedData.email);
      
      if (existingUser) {
        return NextResponse.json(
          { error: 'User already exists with this email address' },
          { status: 400 }
        );
      }

      // Hash password (bcrypt 10 rounds)
      const password_hash = await bcrypt.hash(validatedData.password, 10);

      // Create new user in shared mock database
      const newUser = mockDB.createUser({
        name: validatedData.name,
        email: validatedData.email,
        password_hash,
        company: validatedData.company,
        role: validatedData.role,
        twofa_enabled: false
      });

      // Generate JWT token
      const token = signJWT({
        userId: newUser.id,
        email: newUser.email,
        role: newUser.role
      });

      // Create response with HTTP-only cookie
      const response = NextResponse.json({
        success: true,
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          company: newUser.company,
          role: newUser.role,
          twofa_enabled: newUser.twofa_enabled
        },
        redirectTo: '/connect'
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

    } else {
      // Real Supabase signup
      // Check if user already exists
      const { data: existingUser } = await supabase!
        .from('users')
        .select('id')
        .eq('email', validatedData.email)
        .single();

      if (existingUser) {
        return NextResponse.json(
          { error: 'User already exists with this email address' },
          { status: 400 }
        );
      }

      // Hash password (bcrypt 10 rounds)
      const password_hash = await bcrypt.hash(validatedData.password, 10);

      // Insert user
      const { data: newUser, error } = await supabase!
        .from('users')
        .insert({
          name: validatedData.name,
          email: validatedData.email,
          password_hash,
          company: validatedData.company,
          role: validatedData.role,
          twofa_enabled: false
        })
        .select('id, name, email, company, role, twofa_enabled, created_at')
        .single();

      if (error) {
        console.error('❌ User creation failed:', error);
        return NextResponse.json(
          { error: 'Failed to create user account' },
          { status: 500 }
        );
      }

      // Generate JWT token
      const token = signJWT({
        userId: newUser.id,
        email: newUser.email,
        role: newUser.role
      });

      // Create response with HTTP-only cookie
      const response = NextResponse.json({
        success: true,
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          company: newUser.company,
          role: newUser.role,
          twofa_enabled: newUser.twofa_enabled
        },
        redirectTo: '/connect'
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
    }

  } catch (error) {
    console.error('❌ Signup error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid data', issues: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Signup failed' },
      { status: 500 }
    );
  }
}
