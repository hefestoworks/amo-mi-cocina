
import { Router } from 'express';
import * as authController from './auth.controller';
import { authenticate } from '../../middlewares/auth.middleware';

export const authRouter: Router = Router();

// =========================================
// RUTAS PÚBLICAS (sin autenticación)
// =========================================

/**
 * POST /api/v1/auth/register
 * Registrar nuevo usuario
 */
authRouter.post('/register', authController.register);

/**
 * POST /api/v1/auth/login  
 * Iniciar sesión
 */
authRouter.post('/login', authController.login);

/**
 * POST /api/v1/auth/refresh
 * Renovar access token usando refresh token
 */
authRouter.post('/refresh', authController.refreshToken);

/**
 * GET /api/v1/auth/check-email?email=test@example.com
 * Verificar si un email está disponible
 */
authRouter.get('/check-email', authController.checkEmailAvailability);

// =========================================
// RUTAS PROTEGIDAS (requieren autenticación)
// =========================================

/**
 * GET /api/v1/auth/me
 * Obtener información del usuario actual
 */
authRouter.get('/me', authenticate, authController.getCurrentUser);

/**
 * POST /api/v1/auth/change-password
 * Cambiar contraseña del usuario actual
 */
authRouter.post('/change-password', authenticate, authController.changePassword);

/**
 * POST /api/v1/auth/logout
 * Cerrar sesión (opcional con JWT stateless)
 */
authRouter.post('/logout', authenticate, authController.logout);

/**
 * GET /api/v1/auth/validate
 * Validar token actual
 */
authRouter.get('/validate', authenticate, authController.validateToken);

export default authRouter;