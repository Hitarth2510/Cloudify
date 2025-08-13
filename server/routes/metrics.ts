import { Request, Response } from 'express';
import { supabase } from '../lib/supabase.js';
import { authenticateJWT, JWTPayload } from '../lib/auth.js';

/**
 * GET /api/stream/latest-metrics - Get latest metrics for authenticated user
 */
export async function getLatestMetrics(req: Request, res: Response) {
  try {
    const user = (req as any).user as JWTPayload;
    const userId = user.userId;

    // Get recent metrics (last 2 hours)
    const cutoffTime = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();

    const { data: metrics, error } = await supabase
      .from('cloud_metrics')
      .select('*')
      .eq('user_id', userId)
      .gte('timestamp', cutoffTime)
      .order('timestamp', { ascending: true });

    if (error) {
      console.error('❌ Failed to fetch latest metrics:', error.message);
      return res.status(500).json({
        message: 'Failed to fetch metrics',
        error: error.message
      });
    }

    res.json({
      data: metrics || [],
      count: metrics?.length || 0,
      timeRange: '2 hours',
      lastUpdated: new Date().toISOString()
    });

  } catch (error: any) {
    console.error('❌ Latest metrics error:', error.message);
    res.status(500).json({
      message: 'Failed to fetch latest metrics',
      error: error.message
    });
  }
}