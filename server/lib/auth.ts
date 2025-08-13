import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

// JWT secret key - in production, this should be a strong random secret
const JWT_SECRET = process.env.JWT_SECRET || 'cloudify-dev-secret-key-change-in-production';
const SALT_ROUNDS = 12; // Higher than 10 for better security

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
}

/**
 * Hash a plain text password using bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  try {
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    return hashedPassword;
  } catch (error) {
    console.error('❌ Password hashing failed:', error);
    throw new Error('Failed to hash password');
  }
}

/**
 * Verify a plain text password against a bcrypt hash
 */
export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  try {
    const isValid = await bcrypt.compare(password, hashedPassword);
    return isValid;
  } catch (error) {
    console.error('❌ Password verification failed:', error);
    throw new Error('Failed to verify password');
  }
}

/**
 * Generate a JWT token for authenticated user
 */
export function generateJWT(payload: JWTPayload): string {
  try {
    const token = jwt.sign(payload, JWT_SECRET, {
      expiresIn: '7d', // Token expires in 7 days
      issuer: 'cloudify-app',
      audience: 'cloudify-users'
    });
    return token;
  } catch (error) {
    console.error('❌ JWT generation failed:', error);
    throw new Error('Failed to generate authentication token');
  }
}

/**
 * Verify and decode a JWT token
 */
export function verifyJWT(token: string): JWTPayload {
  try {
    const decoded = jwt.verify(token, JWT_SECRET, {
      issuer: 'cloudify-app',
      audience: 'cloudify-users'
    }) as JWTPayload;
    return decoded;
  } catch (error) {
    console.error('❌ JWT verification failed:', error);
    throw new Error('Invalid or expired authentication token');
  }
}

/**
 * Middleware to authenticate JWT from HTTP-only cookie
 */
export function authenticateJWT(req: Request, res: Response, next: NextFunction) {
  try {
    // Get token from HTTP-only cookie
    const token = req.cookies?.auth_token;
    
    if (!token) {
      return res.status(401).json({ 
        message: 'Authentication required',
        redirectTo: '/login'
      });
    }

    // Verify token
    const payload = verifyJWT(token);
    
    // Add user info to request object
    (req as any).user = payload;
    
    next();
  } catch (error) {
    console.error('❌ Authentication middleware failed:', error);
    res.clearCookie('auth_token'); // Clear invalid cookie
    return res.status(401).json({ 
      message: 'Invalid authentication token',
      redirectTo: '/login'
    });
  }
}

/**
 * Set secure HTTP-only cookie with JWT token
 */
export function setAuthCookie(res: Response, token: string) {
  res.cookie('auth_token', token, {
    httpOnly: true, // Prevent XSS attacks
    secure: process.env.NODE_ENV === 'production', // HTTPS only in production
    sameSite: 'strict', // CSRF protection
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
    path: '/' // Available to entire domain
  });
}

/**
 * Clear authentication cookie
 */
export function clearAuthCookie(res: Response) {
  res.clearCookie('auth_token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/'
  });
}