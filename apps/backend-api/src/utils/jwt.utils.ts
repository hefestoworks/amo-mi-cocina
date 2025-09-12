
import jwt from 'jsonwebtoken';
import { User } from '@prisma/client';
import config from '../config';

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

/**
 * Genera un par de tokens (access y refresh) para un usuario
 */
export const generateTokenPair = (user: Pick<User, 'id' | 'email' | 'role'>): TokenPair => {
  const payload: TokenPayload = {
    userId: user.id,
    email: user.email,
    role: user.role
  };

  const accessToken = jwt.sign(
    payload,
    config.auth.jwtSecret,
    { 
      expiresIn: config.auth.jwtExpiresIn,
      issuer: 'tramontina-ecommerce',
      audience: 'tramontina-users'
    }
  );

  const refreshToken = jwt.sign(
    payload,
    config.auth.refreshSecret,
    { 
      expiresIn: config.auth.refreshExpiresIn,
      issuer: 'tramontina-ecommerce',
      audience: 'tramontina-users'
    }
  );

  return {
    accessToken,
    refreshToken
  };
};

/**
 * Verifica y decodifica un access token
 */
export const verifyAccessToken = (token: string): TokenPayload => {
  try {
    return jwt.verify(token, config.auth.jwtSecret, {
      issuer: 'tramontina-ecommerce',
      audience: 'tramontina-users'
    }) as TokenPayload;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new Error('ACCESS_TOKEN_EXPIRED');
    } else if (error instanceof jwt.JsonWebTokenError) {
      throw new Error('INVALID_ACCESS_TOKEN');
    }
    throw error;
  }
};

/**
 * Verifica y decodifica un refresh token
 */
export const verifyRefreshToken = (token: string): TokenPayload => {
  try {
    return jwt.verify(token, config.auth.refreshSecret, {
      issuer: 'tramontina-ecommerce',
      audience: 'tramontina-users'
    }) as TokenPayload;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new Error('REFRESH_TOKEN_EXPIRED');
    } else if (error instanceof jwt.JsonWebTokenError) {
      throw new Error('INVALID_REFRESH_TOKEN');
    }
    throw error;
  }
};

/**
 * Extrae el token del header Authorization
 */
export const extractTokenFromHeader = (authHeader: string | undefined): string | null => {
  if (!authHeader) {
    return null;
  }

  // Soporta tanto "Bearer token" como solo "token"
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }

  return authHeader;
};

/**
 * Obtiene información del token sin verificarlo (útil para debugging)
 */
export const decodeTokenWithoutVerification = (token: string): TokenPayload | null => {
  try {
    return jwt.decode(token) as TokenPayload;
  } catch {
    return null;
  }
};

/**
 * Verifica si un token está expirado sin validar la firma
 */
export const isTokenExpired = (token: string): boolean => {
  const decoded = decodeTokenWithoutVerification(token);
  if (!decoded || !decoded.exp) {
    return true;
  }
  
  return decoded.exp * 1000 < Date.now();
};

/**
 * Obtiene el tiempo restante del token en segundos
 */
export const getTokenTimeRemaining = (token: string): number => {
  const decoded = decodeTokenWithoutVerification(token);
  if (!decoded || !decoded.exp) {
    return 0;
  }
  
  const remaining = decoded.exp * 1000 - Date.now();
  return Math.max(0, Math.floor(remaining / 1000));
};