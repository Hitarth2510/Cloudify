import { SignJWT, jwtVerify } from 'jose';
import { NextRequest } from 'next/server';

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
}

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';
const secret = new TextEncoder().encode(JWT_SECRET);

export async function signJWTEdge(payload: JWTPayload): Promise<string> {
  return await new SignJWT({ 
    userId: payload.userId,
    email: payload.email,
    role: payload.role 
  } as any)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret);
}

export async function verifyJWTEdge(token: string): Promise<JWTPayload | null> {
  try {
    console.log(`🔍 [Edge] Verifying JWT token: ${token.substring(0, 50)}...`);
    console.log(`🔍 [Edge] Using JWT secret: ${JWT_SECRET.substring(0, 10)}...`);
    
    const { payload } = await jwtVerify(token, secret);
    console.log(`✅ [Edge] JWT verification successful:`, payload);
    
    return {
      userId: payload.userId as string,
      email: payload.email as string,
      role: payload.role as string
    };
  } catch (error) {
    console.log(`❌ [Edge] JWT verification failed:`, error instanceof Error ? error.message : error);
    return null;
  }
}

export async function getJWTFromRequestEdge(request: NextRequest): Promise<JWTPayload | null> {
  const token = request.cookies.get('auth_token')?.value;
  console.log(`🔍 [Edge] Getting JWT from request. Token found: ${token ? 'Yes' : 'No'}`);
  if (!token) {
    console.log(`❌ [Edge] No auth_token cookie found`);
    return null;
  }
  console.log(`🔍 [Edge] Auth token: ${token.substring(0, 50)}...`);
  return await verifyJWTEdge(token);
}
