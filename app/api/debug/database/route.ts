import { NextRequest, NextResponse } from 'next/server';
import { mockDB } from '@/lib/mockDatabase';
import { IS_MOCK_MODE } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  if (!IS_MOCK_MODE) {
    return NextResponse.json(
      { error: 'Database status only available in mock mode' },
      { status: 403 }
    );
  }

  try {
    // Debug and return database status
    mockDB.debugUsers();
    
    return NextResponse.json({
      status: 'Mock Database Active',
      userCount: mockDB.getUserCount(),
      emails: mockDB.listAllEmails(),
      users: mockDB.getAllUsers().map(user => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        company: user.company,
        twofa_enabled: user.twofa_enabled,
        created_at: user.created_at
      }))
    });

  } catch (error) {
    console.error('❌ Database status error:', error);
    return NextResponse.json(
      { error: 'Failed to get database status' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  if (!IS_MOCK_MODE) {
    return NextResponse.json(
      { error: 'Database reset only available in mock mode' },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    
    if (body.action === 'reset') {
      mockDB.resetToDefaults();
      return NextResponse.json({
        message: 'Database reset to defaults',
        userCount: mockDB.getUserCount(),
        emails: mockDB.listAllEmails()
      });
    }

    return NextResponse.json(
      { error: 'Invalid action. Use {"action": "reset"}' },
      { status: 400 }
    );

  } catch (error) {
    console.error('❌ Database reset error:', error);
    return NextResponse.json(
      { error: 'Failed to reset database' },
      { status: 500 }
    );
  }
}
