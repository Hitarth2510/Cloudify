import { NextRequest, NextResponse } from 'next/server';
import { seedSupabaseData, startRealtimeMetricGeneration, createDemoUser } from '@/lib/supabase-seeder';
import { USE_SUPABASE_REALTIME } from '@/lib/supabase-realtime';

export async function POST(request: NextRequest) {
  try {
    if (!USE_SUPABASE_REALTIME) {
      return NextResponse.json({
        error: 'Supabase not configured. Check your environment variables.',
        mock: true
      }, { status: 400 });
    }

    console.log('🌱 Starting Supabase data initialization...');

    // Create demo user first
    await createDemoUser();

    // Seed the database with demo data
    const seedResult = await seedSupabaseData();
    
    if (!seedResult.success) {
      return NextResponse.json({
        error: 'Failed to seed database',
        details: seedResult.error
      }, { status: 500 });
    }

    // Start real-time metric generation
    startRealtimeMetricGeneration();

    return NextResponse.json({
      success: true,
      message: 'Supabase data initialized successfully',
      realtime: true
    });

  } catch (error: any) {
    console.error('❌ Supabase initialization error:', error);
    return NextResponse.json({
      error: 'Failed to initialize Supabase data',
      details: error?.message || 'Unknown error'
    }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    status: USE_SUPABASE_REALTIME ? 'Supabase configured' : 'Using mock data',
    realtime: USE_SUPABASE_REALTIME,
    message: 'Use POST to initialize demo data'
  });
}
