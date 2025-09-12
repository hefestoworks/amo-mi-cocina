
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { PrismaClient, User } from '@prisma/client';
import config from '../config';
import { AppError } from './error.handler';

const prisma = new PrismaClient();

// Extender la interfaz Request para incluir user
declare global {
  namespace Express {
    interface Request {
      user?: User;
      userId?: string;
    }
  }
}

// Interfaz para el payload del JWT
interface JwtPayload {
  userId: string;
  email: string;
  role: string;
  iat: number;
  exp: number;
}

/**
 * Middleware para verificar token JWT y autenticar usuario
 */
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // 1. Extraer token del header Authorization
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      throw new AppError('Token de acceso requerido', 401);
    }

    // Formato esperado: "Bearer <token>"
    const token = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7)
      : authHeader;

    if (!token) {
      throw new AppError('Formato de token inválido', 401);
    }

    // 2. Verificar y decodificar el token
    const decoded = jwt.verify(token, config.auth.jwtSecret) as JwtPayload;

    // 3. Buscar el usuario en la base de datos
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        updatedAt: true
        // Excluimos la password por seguridad
      }
    });

    if (!user) {
      throw new AppError('Usuario no encontrado o token inválido', 401);
    }

    // 4. Adjuntar usuario a la request
    req.user = user as User;
    req.userId = user.id;

    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      next(new AppError('Token inválido', 401));
    } else if (error instanceof jwt.TokenExpiredError) {
      next(new AppError('Token expirado', 401));
    } else if (error instanceof AppError) {
      next(error);
    } else {
      next(new AppError('Error de autenticación', 401));
    }
  }
};

/**
 * Middleware para verificar roles específicos
 * Se usa después del middleware authenticate
 */
export const authorize = (...allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError('Usuario no autenticado', 401));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new AppError('Permisos insuficientes para acceder a este recurso', 403));
      return;
    }

    next();
  };
};

/**
 * Middleware para rutas que requieren rol de administrador
 */
export const requireAdmin = authorize('ADMIN');

/**
 * Middleware para rutas que requieren usuario cliente o admin
 */
export const requireUser = authorize('CLIENT', 'ADMIN');

/**
 * Middleware opcional de autenticación
 * No falla si no hay token, pero lo procesa si existe
 */
export const optionalAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      // No hay token, continúa sin usuario
      next();
      return;
    }

    const token = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7)
      : authHeader;

    if (!token) {
      next();
      return;
    }

    // Intentar verificar el token
    const decoded = jwt.verify(token, config.auth.jwtSecret) as JwtPayload;
    
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        updatedAt: true
      }
    });

    if (user) {
      req.user = user as User;
      req.userId = user.id;
    }

    next();
  } catch (error) {
    // Si hay error en el token opcional, simplemente continúa sin usuario
    next();
  }
};

/**
 * Función helper para generar tokens JWT
 */
export const generateTokens = (user: { id: string; email: string; role: string }) => {
  const payload = {
    userId: user.id,
    email: user.email,
    role: user.role
  };

  const accessToken = jwt.sign(
    payload,
    config.auth.jwtSecret,
    { expiresIn: config.auth.jwtExpiresIn }
  );

  const refreshToken = jwt.sign(
    payload,
    config.auth.refreshSecret,
    { expiresIn: config.auth.refreshExpiresIn }
  );

  return {
    accessToken,
    refreshToken
  };
};

/**
 * Función helper para verificar refresh token
 */
export const verifyRefreshToken = (refreshToken: string): JwtPayload => {
  return jwt.verify(refreshToken, config.auth.refreshSecret) as JwtPayload;
};

/**
 * Middleware para validar que el usuario puede acceder a sus propios recursos
 * o es administrador
 */
export const requireOwnershipOrAdmin = (userIdParam: string = 'userId') => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError('Usuario no autenticado', 401));
      return;
    }

    const resourceUserId = req.params[userIdParam];
    
    // Admin puede acceder a cualquier recurso
    if (req.user.role === 'ADMIN') {
      next();
      return;
    }

    // Usuario solo puede acceder a sus propios recursos
    if (req.user.id !== resourceUserId) {
      next(new AppError('No tienes permisos para acceder a este recurso', 403));
      return;
    }

    next();
  };
};