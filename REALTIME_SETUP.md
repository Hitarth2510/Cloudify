# Real-time Supabase Integration Guide

This guide explains how to set up real-time Supabase data for the CloudPilot AI dashboard.

## Current Status
- ✅ Real-time infrastructure implemented
- ✅ Text contrast issues fixed (black text on white backgrounds)
- ✅ Supabase schema and seeding system ready
- ⚠️ Currently using mock data (Supabase not configured)

## Features Implemented

### 1. Real-time Dashboard Updates
- **Automatic data refresh** via Supabase real-time subscriptions
- **Fallback polling** every 30 seconds if real-time unavailable
- **Live status indicator** showing real-time vs mock data mode
- **Optimized chart updates** with proper data aggregation

### 2. Text Color Fixes
- **Chart text**: Dark gray (#374151) for good contrast on white backgrounds
- **Table headers**: Updated from light gray to dark gray (#6B7280)
- **Legends and tooltips**: Proper contrast ratios for accessibility
- **Axis labels**: Consistent dark gray text throughout

### 3. Supabase Integration
- **Schema**: Comprehensive PostgreSQL schema with real-time enabled
- **Data seeding**: Automatic demo data generation
- **Real-time subscriptions**: WebSocket-based live updates
- **Metric generation**: Continuous realistic metric simulation

## Quick Setup (Mock Mode - Already Working)

The dashboard currently works with realistic mock data that updates every 8 seconds:

1. **Start the servers**:
   ```bash
   npm run dev        # Backend server (port 5000)
   npm run next:dev   # Frontend (port 3000)
   ```

2. **Access the dashboard**:
   - Login: `demo@example.com` / `password123`
   - Dashboard URL: `http://localhost:3000/dashboard`

## Real-time Supabase Setup (Optional)

To enable true real-time data with Supabase:

### Step 1: Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Wait for project setup to complete

### Step 2: Configure Database
1. Go to SQL Editor in your Supabase dashboard
2. Copy and run the schema from `supabase-schema.sql`
3. Enable real-time for tables (already included in schema)

### Step 3: Update Environment Variables
1. Get your project URL and anon key from Settings > API
2. Update `.env` file:
   ```env
   SUPABASE_URL=https://your-project-ref.supabase.co
   SUPABASE_ANON_KEY=your_actual_anon_key_here
   USE_MOCK_DATA=false
   ```

### Step 4: Initialize Demo Data
1. Restart your servers after updating .env
2. Run the seeding API:
   ```bash
   curl -X POST http://localhost:3000/api/supabase/seed
   ```

### Step 5: Verify Real-time
1. Check status: `GET /api/dashboard/realtime`
2. Open dashboard - should show "Real-time" indicator
3. Data will update automatically via WebSocket subscriptions

## Architecture Overview

### Data Flow
```
Supabase Database → Real-time Subscriptions → Dashboard Updates
     ↓                       ↓                      ↓
PostgreSQL Tables    WebSocket Events    React State Updates
```

### Components
- **`lib/supabase-realtime.ts`**: Client-side real-time setup
- **`lib/supabase-seeder.ts`**: Database seeding and metric generation
- **`app/api/dashboard/data/route.ts`**: Main data API with Supabase integration
- **`app/dashboard/page.tsx`**: Real-time dashboard with subscriptions

### Real-time Features
- **Metrics**: New data points every 30 seconds
- **Resources**: State changes (start/stop instances)
- **Costs**: Live cost calculations in INR
- **Charts**: Automatic updates without page refresh

## Troubleshooting

### Common Issues

1. **"Using mock data" status**:
   - Check environment variables are set correctly
   - Ensure `USE_MOCK_DATA=false`
   - Verify Supabase URL format: `https://project.supabase.co`

2. **Charts not updating**:
   - Check browser console for WebSocket errors
   - Verify Supabase project has real-time enabled
   - Ensure tables have proper RLS policies

3. **Text visibility issues**:
   - All text colors have been updated for contrast
   - Charts use dark text on white backgrounds
   - Tables use gray backgrounds with dark text

### Debug Endpoints
- `GET /api/dashboard/realtime` - Check real-time status
- `GET /api/supabase/seed` - Check Supabase configuration
- `POST /api/supabase/seed` - Initialize demo data

## Current Demo Data

The system includes realistic demo data:
- **6 cloud instances** across AWS, GCP, Azure
- **Hourly costs** in USD converted to INR
- **Live metrics**: CPU, memory, network usage
- **Resource states**: Running, stopped, terminated

## Benefits of Real-time Mode

1. **Live Updates**: Data changes appear instantly
2. **Scalable**: Supports multiple users with individual data
3. **Production Ready**: PostgreSQL with proper indexing
4. **Cost Efficient**: Automatic cleanup of old metrics
5. **Extensible**: Easy to add new providers and metrics

## Next Steps

With real-time Supabase enabled, you can:
- Add actual cloud provider integrations
- Implement user-specific data isolation
- Add more complex AI suggestions
- Scale to multiple organizations
- Add audit logs and compliance features

The foundation is ready for production deployment!
