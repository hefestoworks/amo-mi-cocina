
import express, { Request, Response, Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { errorHandler } from './middlewares/error.handler';
import { notFoundHandler } from './middlewares/not-found.handler';

// Importar rutas de los módulos
import authRouter from './modules/auth/auth.routes';
import productsRouter from './modules/products/product.routes';
import ordersRouter from './modules/orders/order.routes';
import usersRouter from './modules/users/user.routes';
import paymentsRouter from './modules/payments/payment.routes';
import config from './config';

const app:Application = express();

// =========================================
// MIDDLEWARES GLOBALES
// =========================================

// 🔒 Seguridad - Helmet añade headers de seguridad
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// 🌐 CORS - Permitir peticiones desde el frontend
app.use(cors({
  origin: [
    'http://localhost:3000', // Frontend en desarrollo
    'http://localhost:1337', // Strapi CMS
    process.env.FRONTEND_URL || 'http://localhost:3000',
    process.env.STRAPI_URL || 'http://localhost:1337'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// 📝 Logging - Morgan para registrar peticiones HTTP
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// 📦 Body parsing - Para procesar JSON y formularios
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// =========================================
// RUTAS DE SALUD Y DOCUMENTACIÓN
// =========================================

// 🏥 Health check - Para monitoreo y load balancers
app.get('/health', (req:Request, res:Response) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: config.server.nodeEnv,
    version: process.env.npm_package_version || '1.0.0'
  });
});

// 📚 Documentación básica de la API
app.get('/api/docs', (req:Request, res:Response) => {
  res.json({
    title: 'Amo mi cocina E-commerce API',
    version: '1.0.0',
    description: 'API REST para e-commerce de productos Tramontina',
    endpoints: {
      auth: '/api/v1/auth - Autenticación y registro de usuarios',
      products: '/api/v1/products - Gestión de productos',
      orders: '/api/v1/orders - Gestión de órdenes de compra',
      users: '/api/v1/users - Gestión de usuarios',
      payments: '/api/v1/payments - Procesamiento de pagos',
      health: '/health - Estado de la API'
    },
    documentation: 'Para documentación completa, visita /api/docs'
  });
});

// =========================================
// RUTAS PRINCIPALES DE LA API
// =========================================

// Prefijo base para todas las rutas de la API
const API_PREFIX = '/api/v1';

// 🔐 Rutas de autenticación (login, registro, refresh token)
app.use(`${API_PREFIX}/auth`, authRouter);

// 🛍️ Rutas de productos (catálogo, búsqueda, filtros)
app.use(`${API_PREFIX}/products`, productsRouter);

// 📋 Rutas de órdenes (crear, consultar, actualizar estado)
app.use(`${API_PREFIX}/orders`, ordersRouter);

// 👥 Rutas de usuarios (perfil, direcciones, historial)
app.use(`${API_PREFIX}/users`, usersRouter);

// 💳 Rutas de pagos (procesamiento, webhooks, reembolsos)
app.use(`${API_PREFIX}/payments`, paymentsRouter);

// =========================================
// MANEJO DE ERRORES
// =========================================

// 🔍 Middleware para rutas no encontradas (404)
app.use('*', notFoundHandler);

// ⚠️ Middleware global de manejo de errores
app.use(errorHandler);

export default app;