
import { Request, Response } from 'express';

/**
 * Middleware para manejar rutas no encontradas (404)
 * Se ejecuta cuando ninguna ruta anterior coincide con la petición
 */
export const notFoundHandler = (req: Request, res: Response): void => {
  const errorResponse = {
    success: false,
    error: {
      message: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
      statusCode: 404,
      details: 'La ruta solicitada no existe en esta API'
    },
    timestamp: new Date().toISOString(),
    availableEndpoints: {
      auth: '/api/v1/auth',
      products: '/api/v1/products',
      orders: '/api/v1/orders',
      users: '/api/v1/users',
      payments: '/api/v1/payments',
      documentation: '/api/docs',
      health: '/health'
    }
  };

  // Log de la ruta no encontrada para debugging
  if (process.env.NODE_ENV === 'development') {
    console.warn('🔍 Ruta no encontrada:', {
      method: req.method,
      url: req.originalUrl,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      timestamp: new Date().toISOString()
    });
  }

  res.status(404).json(errorResponse);
};