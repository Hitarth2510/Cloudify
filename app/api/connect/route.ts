import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getJWTFromRequest } from '@/lib/auth';
import { z } from 'zod';

// Key validation patterns
const keyPatterns = {
  aws: /^AKIA[0-9A-Z]{16}$/,
  gcp: /^AIza[0-9A-Za-z\-_]{35}$/,
  azure: /^[A-Za-z0-9]{32}$/
};

const connectSchema = z.object({
  connections: z.array(z.object({
    provider: z.enum(['aws', 'gcp', 'azure']),
    apiKey: z.string().min(1, 'API key is required')
  }))
});

function maskApiKey(provider: string, apiKey: string): string {
  if (provider === 'aws') {
    return `AKIA${'*'.repeat(12)}${apiKey.slice(-4)}`;
  } else if (provider === 'gcp') {
    return `AIza${'*'.repeat(31)}${apiKey.slice(-4)}`;
  } else if (provider === 'azure') {
    return `${'*'.repeat(28)}${apiKey.slice(-4)}`;
  }
  return apiKey;
}

export async function POST(request: NextRequest) {
  try {
    const user = getJWTFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = connectSchema.parse(body);

    // Validate API key formats
    for (const connection of validatedData.connections) {
      const pattern = keyPatterns[connection.provider];
      if (!pattern.test(connection.apiKey)) {
        return NextResponse.json(
          { error: `Invalid ${connection.provider.toUpperCase()} API key format` },
          { status: 400 }
        );
      }
    }

    // Insert connections into database
    const connectionsToInsert = validatedData.connections.map(connection => ({
      user_id: user.userId,
      provider: connection.provider,
      api_key_masked: maskApiKey(connection.provider, connection.apiKey),
      sandbox: true
    }));

    const { data, error } = await supabase
      .from('cloud_connections')
      .insert(connectionsToInsert)
      .select();

    if (error) {
      console.error('❌ Failed to save connections:', error);
      return NextResponse.json(
        { error: 'Failed to save cloud connections' },
        { status: 500 }
      );
    }

    // Create sample resources for connected providers
    const sampleResources = [];
    
    for (const connection of validatedData.connections) {
      if (connection.provider === 'aws') {
        sampleResources.push(
          {
            user_id: user.userId,
            provider: 'aws',
            instance_id: `i-${Math.random().toString(36).substring(2, 13)}`,
            instance_type: 't3.medium',
            region: 'ap-south-1',
            state: 'running',
            hourly_inr: 12.50
          },
          {
            user_id: user.userId,
            provider: 'aws',
            instance_id: `i-${Math.random().toString(36).substring(2, 13)}`,
            instance_type: 'm5.large',
            region: 'ap-south-1',
            state: 'running',
            hourly_inr: 28.00
          }
        );
      } else if (connection.provider === 'gcp') {
        sampleResources.push(
          {
            user_id: user.userId,
            provider: 'gcp',
            instance_id: `gcp-vm-${Math.random().toString(36).substring(2, 8)}`,
            instance_type: 'e2-standard-2',
            region: 'asia-south1',
            state: 'running',
            hourly_inr: 10.80
          }
        );
      } else if (connection.provider === 'azure') {
        sampleResources.push(
          {
            user_id: user.userId,
            provider: 'azure',
            instance_id: `az-vm-${Math.random().toString(36).substring(2, 8)}`,
            instance_type: 'Standard_B2s',
            region: 'Central India',
            state: 'running',
            hourly_inr: 15.20
          }
        );
      }
    }

    if (sampleResources.length > 0) {
      await supabase
        .from('resources')
        .insert(sampleResources);
    }

    return NextResponse.json({
      success: true,
      connections: data,
      message: 'Cloud connections saved successfully',
      sandbox: true
    });

  } catch (error) {
    console.error('❌ Connect error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid data', issues: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to connect cloud providers' },
      { status: 500 }
    );
  }
}
