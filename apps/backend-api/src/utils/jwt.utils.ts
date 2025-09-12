import jwt, { SignOptions } from "jsonwebtoken";
import { User } from "@prisma/client";
import config from "../config";
import ms from "ms";
import {
  InvalidTokenError,
  TokenExpiredError,
} from "@/middlewares/error.handler";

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

interface JwtConfig {
  jwtSecret: string;
  refreshSecret: string;
  jwtExpiresIn: string;
  refreshExpiresIn: string;
}

// ========================================
// FUNCIONES DE VALIDACIÓN Y SEGURIDAD
// ========================================

/**
 * Valida que un valor sea una cadena no vacía
 * Esta función actúa como "type guard" para TypeScript
 */
const validateStringConfig = (value: unknown, configName: string): string => {
  if (typeof value !== "string" || value.length === 0) {
    throw new Error(
      `Configuración inválida: ${configName} debe ser una cadena no vacía`
    );
  }
  return value;
};

/**
 * Valida específicamente los valores de expiración de JWT
 * Acepta formatos como: '1h', '24h', '7d', '30m', etc.
 */
const validateExpirationFormat = (
  value: string,
  configName: string
): string => {
  // Patrón para validar formatos de tiempo válidos para JWT
  const timeFormatRegex = /^(\d+[smhdwy]|\d+)$/i;

  if (!timeFormatRegex.test(value)) {
    throw new Error(
      `Configuración inválida: ${configName} debe tener formato válido (ej: '1h', '24h', '7d')`
    );
  }

  return value;
};

/**
 * Obtiene y valida la configuración JWT necesaria
 * Esta función centraliza toda la validación y actúa como "assertion function"
 */
const getValidatedJWTConfig = (): JwtConfig => {
  // Validar secretos
  const jwtSecret = validateStringConfig(config.auth.jwtSecret, "JWT_SECRET");
  const refreshSecret = validateStringConfig(
    config.auth.refreshSecret,
    "JWT_REFRESH_SECRET"
  );

  // Validar tiempos de expiración con formato específico
  const jwtExpiresIn = validateExpirationFormat(
    validateStringConfig(config.auth.jwtExpiresIn, "JWT_EXPIRES_IN"),
    "JWT_EXPIRES_IN"
  );

  const refreshExpiresIn = validateExpirationFormat(
    validateStringConfig(
      config.auth.refreshExpiresIn,
      "JWT_REFRESH_EXPIRES_IN"
    ),
    "JWT_REFRESH_EXPIRES_IN"
  );

  return {
    jwtSecret,
    refreshSecret,
    jwtExpiresIn,
    refreshExpiresIn,
  };
};

// ========================================
// FUNCIONES PRINCIPALES DE JWT
// ========================================

/**
 * Genera un par de tokens (access y refresh) para un usuario
 */
export const generateTokenPair = (
  user: Pick<User, "id" | "email" | "role">
): TokenPair => {
  try {
    // 1. Validar configuración antes de usar
    const { jwtSecret, refreshSecret, jwtExpiresIn, refreshExpiresIn } =
      getValidatedJWTConfig();

    //Convertir jwtExpiresIn a milisegundos para pasar a SignOptions
    const valueInMs = ms(parseFloat(jwtExpiresIn));
    const jwtExpiresInSeconds = valueInMs
      ? Math.floor(parseFloat(valueInMs) / 1000)
      : 86400; // Default a 24h si ms falla

    //Convertir refreshExpiresIn a milisegundos para pasar a SignOptions
    const refreshValueInMs = ms(parseFloat(refreshExpiresIn));
    const refreshExpiresInSeconds = refreshValueInMs
      ? Math.floor(parseFloat(refreshValueInMs) / 1000)
      : 604800; // Default a 7d si ms falla

    // 2. Crear payload consistente
    const payload: TokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    const optionsAccess: SignOptions = {
      expiresIn: jwtExpiresInSeconds,
      issuer: "tramontina-ecommerce",
      audience: "tramontina-users",
      algorithm: "HS256",
    };

    const optionRefresh: SignOptions = {
      expiresIn: refreshExpiresInSeconds,
      issuer: "tramontina-ecommerce",
      audience: "tramontina-users",
      algorithm: "HS256",
    };

    // 3. Generar access token con configuración validada
    const accessToken = jwt.sign(payload, jwtSecret, optionsAccess);

    // 4. Generar refresh token con configuración validada
    const refreshToken = jwt.sign(payload, refreshSecret, optionRefresh);
    return {
      accessToken,
      refreshToken,
    };
  } catch (error) {
    // Convertir errores de configuración en errores más específicos
    if (
      error instanceof Error &&
      error.message.includes("Configuración inválida")
    ) {
      throw new Error(`Error de configuración JWT: ${error.message}`);
    }

    throw new Error(
      `Error al generar tokens JWT: ${error instanceof Error ? error.message : "Error desconocido"}`
    );
  }
};

/**
 * Verifica y decodifica un access token
 */
export const verifyAccessToken = (token: string): TokenPayload => {
  try {
    const jwtConfig = getValidatedJWTConfig();

    return jwt.verify(token, jwtConfig.jwtSecret, {
      issuer: "tramontina-ecommerce",
      audience: "tramontina-users",
      algorithms: ["HS256"], // Especificar algoritmos permitidos
    }) as TokenPayload;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new TokenExpiredError();
    } else if (error instanceof jwt.JsonWebTokenError) {
      throw new InvalidTokenError();
    }
    throw error;
  }
};

/**
 * Verifica y decodifica un refresh token
 */
export const verifyRefreshToken = (token: string): TokenPayload => {
  try {
    const jwtConfig = getValidatedJWTConfig();

    return jwt.verify(token, jwtConfig.refreshSecret, {
      issuer: "tramontina-ecommerce",
      audience: "tramontina-users",
      algorithms: ["HS256"],
    }) as TokenPayload;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new Error("REFRESH_TOKEN_EXPIRED");
    } else if (error instanceof jwt.JsonWebTokenError) {
      throw new Error("INVALID_REFRESH_TOKEN");
    }
    throw error;
  }
};

/**
 * Extrae el token del header Authorization
 */
export const extractTokenFromHeader = (
  authHeader: string | undefined
): string | null => {
  if (!authHeader) {
    return null;
  }

  // Soporta tanto "Bearer token" como solo "token"
  if (authHeader.startsWith("Bearer ")) {
    return authHeader.substring(7);
  }

  return authHeader;
};

/**
 * Obtiene información del token sin verificarlo (útil para debugging)
 */
export const decodeTokenWithoutVerification = (
  token: string
): TokenPayload | null => {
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
