import jwt from 'jsonwebtoken';
import { NextRequest } from 'next/server';

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
}

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';

export function signJWT(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyJWT(token: string): JWTPayload | null {
  try {
    console.log(`🔍 Verifying JWT token: ${token.substring(0, 50)}...`);
    console.log(`🔍 Using JWT secret: ${JWT_SECRET.substring(0, 10)}...`);
    const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;
    console.log(`✅ JWT verification successful:`, decoded);
    return decoded;
  } catch (error) {
    console.log(`❌ JWT verification failed:`, error instanceof Error ? error.message : error);
    return null;
  }
}

export function getJWTFromRequest(request: NextRequest): JWTPayload | null {
  const token = request.cookies.get('auth_token')?.value;
  console.log(`🔍 Getting JWT from request. Token found: ${token ? 'Yes' : 'No'}`);
  if (!token) {
    console.log(`❌ No auth_token cookie found`);
    return null;
  }
  console.log(`🔍 Auth token: ${token.substring(0, 50)}...`);
  return verifyJWT(token);
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2
  }).format(amount);
}

export function formatIST(date: string | Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }).format(new Date(date));
}
