
import { Request, Response, NextFunction } from 'express';
import * as authService from './auth.service';
import { 
  RegisterUserSchema, 
  LoginUserSchema, 
  RefreshTokenSchema, 
  ChangePasswordSchema,
  CheckEmailSchema 
} from './auth.dto';
import { asyncErrorHandler } from '../../middlewares/error.handler';

/**
 * Registrar nuevo usuario
 */
export const register = asyncErrorHandler(async (req: Request, res: Response): Promise<void> => {
  // 1. Validar datos de entrada
  const validatedData = RegisterUserSchema.parse(req.body);

  // 2. Registrar usuario
  const result = await authService.registerNewUser(validatedData);

  // 3. Respuesta exitosa
  res.status(201).json({
    success: true,
    message: 'Usuario registrado exitosamente',
    data: {
      user: result.user,
      tokens: result.tokens
    }
  });
});

/**
 * Iniciar sesión
 */
export const login = asyncErrorHandler(async (req: Request, res: Response): Promise<void> => {
  // 1. Validar datos de entrada
  const validatedData = LoginUserSchema.parse(req.body);

  // 2. Autenticar usuario
  const result = await authService.authenticateUser(validatedData);

  // 3. Respuesta exitosa
  res.status(200).json({
    success: true,
    message: 'Inicio de sesión exitoso',
    data: {
      user: result.user,
      tokens: result.tokens
    }
  });
});

/**
 * Renovar access token
 */
export const refreshToken = asyncErrorHandler(async (req: Request, res: Response): Promise<void> => {
  // 1. Validar refresh token
  const { refreshToken } = RefreshTokenSchema.parse(req.body);

  // 2. Renovar tokens
  const tokens = await authService.refreshAccessToken(refreshToken);

  // 3. Respuesta exitosa
  res.status(200).json({
    success: true,
    message: 'Token renovado exitosamente',
    data: { tokens }
  });
});

/**
 * Obtener información del usuario actual
 */
export const getCurrentUser = asyncErrorHandler(async (req: Request, res: Response): Promise<void> => {
  // req.userId viene del middleware authenticate
  const userId = req.userId!;

  const user = await authService.getCurrentUser(userId);

  res.status(200).json({
    success: true,
    data: { user }
  });
});

/**
 * Cambiar contraseña
 */
export const changePassword = asyncErrorHandler(async (req: Request, res: Response): Promise<void> => {
  // 1. Validar datos
  const { currentPassword, newPassword } = ChangePasswordSchema.parse(req.body);
  const userId = req.userId!;

  // 2. Cambiar contraseña
  const result = await authService.changePassword(userId, currentPassword, newPassword);

  // 3. Respuesta exitosa
  res.status(200).json({
    success: true,
    message: result.message
  });
});

/**
 * Verificar disponibilidad de email
 */
export const checkEmailAvailability = asyncErrorHandler(async (req: Request, res: Response): Promise<void> => {
  // 1. Validar email
  const { email } = CheckEmailSchema.parse(req.query);

  // 2. Verificar disponibilidad
  const result = await authService.checkEmailAvailability(email);

  // 3. Respuesta
  res.status(200).json({
    success: true,
    data: result
  });
});

/**
 * Cerrar sesión (logout)
 * Nota: En una implementación con JWT stateless, el logout se maneja del lado del cliente
 * eliminando los tokens. Aquí solo confirmamos la acción.
 */
export const logout = asyncErrorHandler(async (req: Request, res: Response): Promise<void> => {
  // En una implementación más avanzada, podrías:
  // 1. Agregar el token a una blacklist
  // 2. Almacenar tokens activos en Redis y eliminarlos
  // 3. Usar refresh tokens con revocación en base de datos

  res.status(200).json({
    success: true,
    message: 'Sesión cerrada exitosamente'
  });
});

/**
 * Validar token actual (útil para verificar si el usuario está autenticado)
 */
export const validateToken = asyncErrorHandler(async (req: Request, res: Response): Promise<void> => {
  // Si llegamos aquí, el middleware authenticate ya validó el token
  res.status(200).json({
    success: true,
    message: 'Token válido',
    data: {
      user: req.user,
      valid: true
    }
  });
});
