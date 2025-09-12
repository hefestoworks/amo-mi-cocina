import * as dotenv from 'dotenv';

// Cargar variables de entorno
dotenv.config();

// Función para validar variables de entorno requeridas
const requiredEnvVars = [
  'DATABASE_URL',
  'JWT_SECRET'
];

const validateEnvVars = (): void => {
  const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
  
  if (missingVars.length > 0) {
    throw new Error(`Faltan las siguientes variables de entorno: ${missingVars.join(', ')}`);
  }
};

// Validar variables críticas al iniciar
validateEnvVars();

// Configuración centralizada de la aplicación
export const config = {
  // Configuración del servidor
  server: {
    port: parseInt(process.env.PORT || '3001'),
    nodeEnv: process.env.NODE_ENV || 'development',
    isDevelopment: process.env.NODE_ENV === 'development',
    isProduction: process.env.NODE_ENV === 'production'
  },

  // Base de datos
  database: {
    url: process.env.DATABASE_URL!
  },

  // URLs de servicios
  urls: {
    frontend: process.env.FRONTEND_URL || 'http://localhost:3000',
    strapi: process.env.STRAPI_URL || 'http://localhost:1337',
    apiBase: process.env.API_BASE_URL || 'http://localhost:3001'
  },

  // JWT y autenticación
  auth: {
    jwtSecret: process.env.JWT_SECRET!,
    jwtExpiresIn: (process.env.JWT_EXPIRES_IN || '24h') as string,
    refreshSecret: process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET!,
    refreshExpiresIn: (process.env.JWT_REFRESH_EXPIRES_IN || '7d') as string,
    bcryptSaltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS || '12')
  },

  // Mercado Pago
  mercadoPago: {
    accessToken: process.env.MP_ACCESS_TOKEN || '',
    publicKey: process.env.MP_PUBLIC_KEY || '',
    clientId: process.env.MP_CLIENT_ID || '',
    clientSecret: process.env.MP_CLIENT_SECRET || '',
    webhookUrl: process.env.MP_WEBHOOK_URL || ''
  },

  // Email
  email: {
    smtp: {
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      user: process.env.SMTP_USER || '',
      pass: process.env.SMTP_PASS || ''
    },
    storeEmail: process.env.STORE_EMAIL || 'store@company.com',
    adminEmail: process.env.ADMIN_EMAIL || 'admin@company.com'
  },

  // Archivos y uploads
  upload: {
    maxSize: parseInt(process.env.UPLOAD_MAX_SIZE || '10485760'), // 10MB
    allowedTypes: (process.env.UPLOAD_ALLOWED_TYPES || 'image/jpeg,image/png,image/webp').split(',')
  },

  // CORS
  cors: {
    allowedOrigins: (process.env.ALLOWED_ORIGINS || 'http://localhost:3000,http://localhost:1337').split(',')
  },

  // Rate limiting
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutos
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100')
  },

  // Logging
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    filePath: process.env.LOG_FILE_PATH || './logs/app.log',
    debug: process.env.DEBUG === 'true',
    showStackTraces: process.env.SHOW_STACK_TRACES === 'true'
  }
};

// Función para obtener configuración según el entorno
export const getEnvConfig = () => {
  if (config.server.isProduction) {
    return {
      ...config,
      logging: {
        ...config.logging,
        level: 'warn',
        debug: false,
        showStackTraces: false
      }
    };
  }
  
  return config;
};

// Exportar configuración por defecto
export default config;