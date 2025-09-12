import { Request, Response, NextFunction } from "express";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";

// Definir tipos de errores personalizados
export interface APIError extends Error {
  statusCode?: number;
  isOperational?: boolean;
}

// Clase para errores controlados de la aplicación
export class AppError extends Error implements APIError {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    // Mantener stack trace limpio
    Error.captureStackTrace(this, this.constructor);
  }
}

export class TokenExpiredError extends AppError {
  constructor(message = "El token ha expirado") {
    super(message, 401);
  }
}

export class InvalidTokenError extends AppError {
  constructor(message = "El token es inválido o está malformado") {
    super(message, 401);
  }
}

// Función para determinar si un error es operacional (esperado)
const isOperationalError = (error: APIError): boolean => {
  return error.isOperational || false;
};

// Manejo específico para errores de Prisma
const handlePrismaError = (
  error: Prisma.PrismaClientKnownRequestError
): AppError => {
  switch (error.code) {
    case "P2002":
      // Violación de constraint único
      const target = error.meta?.target as string[];
      const field = target ? target[0] : "campo";
      return new AppError(`El ${field} ya existe`, 409);

    case "P2014":
      // Violación de relación requerida
      return new AppError("La relación requerida no existe", 400);

    case "P2003":
      // Violación de foreign key
      return new AppError("Referencia inválida en la base de datos", 400);

    case "P2025":
      // Registro no encontrado
      return new AppError("Recurso no encontrado", 404);

    case "P2021":
      // Tabla no existe
      return new AppError("Error interno de base de datos", 500);

    default:
      return new AppError("Error de base de datos", 500);
  }
};

// Manejo específico para errores de validación Zod
const handleZodError = (error: ZodError): AppError => {
  const messages = error.errors.map((err) => {
    const path = err.path.join(".");
    return `${path}: ${err.message}`;
  });

  return new AppError(`Errores de validación: ${messages.join(", ")}`, 400);
};

// Manejo específico para errores de JWT
const handleJWTError = (error: Error): AppError => {
  if (error.name === "JsonWebTokenError") {
    return new AppError("Token inválido", 401);
  }
  if (error.name === "TokenExpiredError") {
    return new AppError("Token expirado", 401);
  }
  return new AppError("Error de autenticación", 401);
};

// Middleware principal de manejo de errores
export const errorHandler = (
  error: APIError | Prisma.PrismaClientKnownRequestError | ZodError | Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  let appError: AppError;

  // Determinar el tipo de error y convertirlo a AppError
  if (error instanceof AppError) {
    appError = error;
  } else if (error instanceof Prisma.PrismaClientKnownRequestError) {
    appError = handlePrismaError(error);
  } else if (error instanceof ZodError) {
    appError = handleZodError(error);
  } else if (
    error.name === "JsonWebTokenError" ||
    error.name === "TokenExpiredError"
  ) {
    appError = handleJWTError(error as Error);
  } else {
    // Error genérico no esperado
    appError = new AppError("Error interno del servidor", 500);
  }

  // Log del error para debugging (solo en desarrollo o errores graves)
  if (process.env.NODE_ENV === "development" || !isOperationalError(appError)) {
    console.error("🚨 Error capturado:", {
      message: error.message,
      stack: error.stack,
      url: req.url,
      method: req.method,
      timestamp: new Date().toISOString(),
      userAgent: req.get("User-Agent"),
      ip: req.ip,
    });
  }

  // Estructura de respuesta de error
  const errorResponse = {
    success: false,
    error: {
      message: appError.message,
      statusCode: appError.statusCode,
      ...(process.env.NODE_ENV === "development" && {
        stack: appError.stack,
        originalError: error.message,
      }),
    },
    timestamp: new Date().toISOString(),
    path: req.path,
  };

  // Enviar respuesta de error
  res.status(appError.statusCode).json(errorResponse);
};

// Middleware para capturar errores asíncronos
export const asyncErrorHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
