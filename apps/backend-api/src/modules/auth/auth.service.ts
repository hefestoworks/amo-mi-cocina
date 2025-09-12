
import { PrismaClient, User } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { generateTokenPair, verifyRefreshToken, TokenPair } from '../../utils/jwt.utils';
import { AppError } from '../../middlewares/error.handler';
import config from '../../config';

const prisma = new PrismaClient();

// Tipos para los DTOs
export interface RegisterUserData {
  name: string;
  email: string;
  password: string;
}

export interface LoginUserData {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: Omit<User, 'password'>;
  tokens: TokenPair;
}

/**
 * Registrar nuevo usuario
 */
export const registerNewUser = async (userData: RegisterUserData): Promise<AuthResponse> => {
  const { email, name, password } = userData;

  // 1. Verificar si el usuario ya existe
  const existingUser = await prisma.user.findUnique({
    where: { email }
  });

  if (existingUser) {
    throw new AppError('El email ya está registrado', 409);
  }

  // 2. Hashear la contraseña
  const hashedPassword = await bcrypt.hash(password, config.auth.bcryptSaltRounds);

  // 3. Crear el usuario
  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      role: 'CLIENT' // Por defecto es cliente
    }
  });

  // 4. Generar tokens
  const tokens = generateTokenPair({
    id: user.id,
    email: user.email,
    role: user.role
  });

  // 5. Excluir password de la respuesta
  const { password: _, ...userWithoutPassword } = user;

  return {
    user: userWithoutPassword,
    tokens
  };
};

/**
 * Autenticar usuario (login)
 */
export const authenticateUser = async (loginData: LoginUserData): Promise<AuthResponse> => {
  const { email, password } = loginData;

  // 1. Buscar usuario por email
  const user = await prisma.user.findUnique({
    where: { email }
  });

  if (!user) {
    throw new AppError('Credenciales inválidas', 401);
  }

  // 2. Verificar contraseña
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new AppError('Credenciales inválidas', 401);
  }

  // 3. Generar tokens
  const tokens = generateTokenPair({
    id: user.id,
    email: user.email,
    role: user.role
  });

  // 4. Excluir password de la respuesta
  const { password: _, ...userWithoutPassword } = user;

  return {
    user: userWithoutPassword,
    tokens
  };
};

/**
 * Renovar access token usando refresh token
 */
export const refreshAccessToken = async (refreshToken: string): Promise<TokenPair> => {
  try {
    // 1. Verificar refresh token
    const decoded = verifyRefreshToken(refreshToken);

    // 2. Buscar usuario para verificar que aún existe
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        role: true
      }
    });

    if (!user) {
      throw new AppError('Usuario no encontrado', 401);
    }

    // 3. Generar nuevos tokens
    const tokens = generateTokenPair({
      id: user.id,
      email: user.email,
      role: user.role
    });

    return tokens;
  } catch (error) {
    if (error instanceof Error) {
      switch (error.message) {
        case 'REFRESH_TOKEN_EXPIRED':
          throw new AppError('Refresh token expirado', 401);
        case 'INVALID_REFRESH_TOKEN':
          throw new AppError('Refresh token inválido', 401);
        default:
          throw new AppError('Error al renovar token', 401);
      }
    }
    throw new AppError('Error al renovar token', 401);
  }
};

/**
 * Obtener información del usuario autenticado
 */
export const getCurrentUser = async (userId: string): Promise<Omit<User, 'password'>> => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
      updatedAt: true
    }
  });

  if (!user) {
    throw new AppError('Usuario no encontrado', 404);
  }

  return user;
};

/**
 * Cambiar contraseña del usuario
 */
export const changePassword = async (
  userId: string, 
  currentPassword: string, 
  newPassword: string
): Promise<{ message: string }> => {
  // 1. Buscar usuario con contraseña
  const user = await prisma.user.findUnique({
    where: { id: userId }
  });

  if (!user) {
    throw new AppError('Usuario no encontrado', 404);
  }

  // 2. Verificar contraseña actual
  const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);

  if (!isCurrentPasswordValid) {
    throw new AppError('Contraseña actual incorrecta', 400);
  }

  // 3. Hashear nueva contraseña
  const hashedNewPassword = await bcrypt.hash(newPassword, config.auth.bcryptSaltRounds);

  // 4. Actualizar contraseña
  await prisma.user.update({
    where: { id: userId },
    data: { password: hashedNewPassword }
  });

  return { message: 'Contraseña actualizada exitosamente' };
};

/**
 * Verificar si un email está disponible
 */
export const checkEmailAvailability = async (email: string): Promise<{ available: boolean }> => {
  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true }
  });

  return { available: !existingUser };
};