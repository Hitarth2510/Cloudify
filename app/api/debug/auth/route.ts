import { NextRequest, NextResponse } from 'next/server';
import { getJWTFromRequest } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const user = getJWTFromRequest(request);
    
    console.log('🔍 Auth status check:', user ? `Authenticated as ${user.email}` : 'Not authenticated');
    
    if (user) {
      return NextResponse.json({
        authenticated: true,
        user: {
          id: user.userId,
          email: user.email,
          role: user.role
        }
      });
    } else {
      return NextResponse.json({
        authenticated: false,
        message: 'No valid authentication token found'
      });
    }

  } catch (error) {
    console.error('❌ Auth status error:', error);
    return NextResponse.json(
      { 
        authenticated: false, 
        error: 'Failed to check authentication status',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
