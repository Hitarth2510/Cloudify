import { NextRequest, NextResponse } from 'next/server';
import { getJWTFromRequest } from '@/lib/auth';

interface RecentAction {
  id: string;
  timestamp: string;
  action: string;
  resourceName: string;
  instanceId: string;
  provider: string;
  status: 'success' | 'failed' | 'pending';
  savings?: number;
  description: string;
}

// In-memory storage for demo (use database in production)
const recentActions: Map<string, RecentAction[]> = new Map();

export async function GET(request: NextRequest) {
  try {
    const user = getJWTFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userActions = recentActions.get(user.userId) || [];
    
    // Return last 20 actions, sorted by timestamp (newest first)
    const sortedActions = userActions
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 20);

    return NextResponse.json({
      actions: sortedActions,
      total: userActions.length
    });

  } catch (error) {
    console.error('❌ Failed to fetch recent actions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch recent actions' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = getJWTFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { action, resourceName, instanceId, provider, status, savings, description } = body;

    const newAction: RecentAction = {
      id: `action-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      action,
      resourceName,
      instanceId,
      provider,
      status: status || 'success',
      savings,
      description
    };

    const userActions = recentActions.get(user.userId) || [];
    userActions.push(newAction);
    
    // Keep only last 100 actions per user
    if (userActions.length > 100) {
      userActions.splice(0, userActions.length - 100);
    }
    
    recentActions.set(user.userId, userActions);

    console.log(`📝 Added recent action for user ${user.userId}: ${action} on ${resourceName}`);

    return NextResponse.json({
      success: true,
      action: newAction
    });

  } catch (error) {
    console.error('❌ Failed to add recent action:', error);
    return NextResponse.json(
      { error: 'Failed to add recent action' },
      { status: 500 }
    );
  }
}
