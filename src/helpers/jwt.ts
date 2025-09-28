import * as jwt from 'jsonwebtoken';
import { SignOptions, JwtPayload } from 'jsonwebtoken';

// Environment variables with proper typing
const JWT_SECRET: string = process.env.JWT_SECRET || 'fallback-secret-key';
//const JWT_EXPIRES_IN: string | number = process.env.JWT_EXPIRES_IN || '7d';
const JWT_EXPIRES_IN = (process.env.JWT_EXPIRES_IN || '7d') as jwt.SignOptions['expiresIn'];

// Type for decoded JWT payload
export interface DecodedToken extends JwtPayload {
  userId?: string;   // add your custom fields here
  email?: string;
}

// Generate Access Token
export const generateToken = (payload: object): string => {
  const options: SignOptions = { expiresIn: JWT_EXPIRES_IN };
  return jwt.sign(payload, JWT_SECRET, options);
};

// Verify Token
export const verifyToken = (token: string): DecodedToken | null => {
  try {
    return jwt.verify(token, JWT_SECRET) as DecodedToken;
  } catch (error) {
    return null; // return null if token is invalid/expired
  }
};

// Generate Refresh Token
export const generateRefreshToken = (payload: object): string => {
  const options: SignOptions = { expiresIn: '30d' };
  return jwt.sign(payload, JWT_SECRET, options);
};