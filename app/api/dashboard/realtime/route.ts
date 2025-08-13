import { NextRequest, NextResponse } from 'next/server';
import { USE_SUPABASE_REALTIME } from '@/lib/supabase-realtime';

export async function GET() {
  return NextResponse.json({
    realtime: USE_SUPABASE_REALTIME,
    status: USE_SUPABASE_REALTIME ? 'Real-time Supabase data enabled' : 'Using mock data',
    instructions: USE_SUPABASE_REALTIME 
      ? 'Your dashboard is connected to real-time Supabase data. Data updates will appear automatically.'
      : 'To enable real-time Supabase data:\n1. Set up your Supabase project\n2. Add SUPABASE_URL and SUPABASE_ANON_KEY to your environment\n3. Set USE_MOCK_DATA=false\n4. Run POST /api/supabase/seed to initialize demo data'
  });
}

export async function POST() {
  if (!USE_SUPABASE_REALTIME) {
    return NextResponse.json({
      error: 'Supabase not configured',
      message: 'Please configure your Supabase environment variables first'
    }, { status: 400 });
  }

  return NextResponse.json({
    message: 'Real-time Supabase is already configured',
    status: 'active'
  });
}
