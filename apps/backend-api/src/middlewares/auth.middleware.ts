
import { Request, Response, NextFunction } from 'express';
import { User } from '@prisma/client';
import { AppError } from './error.handler';
import prisma from '../lib/prisma';
import { verifyAccessToken, extractTokenFromHeader } from '../utils/jwt.utils';


// Extender la interfaz Request para incluir user
declare global {
  namespace Express {
    interface Request {
      user?: User;
      userId?: string;
    }
  }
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
    const token = extractTokenFromHeader(req.headers.authorization);
    
    if (!token) {
      throw new AppError('Token de acceso requerido', 401);
    }
    
    const decoded = verifyAccessToken(token);

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new AppError('Usuario no encontrado o token inválido', 401);
    }

    req.user = user as User;
    req.userId = user.id;

    next();
  } catch (error) {
    next(error);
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
    const token = extractTokenFromHeader(req.headers.authorization);
      
    if (!token) {
      return next();
    }

    // Intentar verificar el token
    const decoded = verifyAccessToken(token);
    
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