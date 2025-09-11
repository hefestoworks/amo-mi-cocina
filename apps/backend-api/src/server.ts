import { PrismaClient } from '@prisma/client';
import * as dotenv from 'dotenv';

//Cargar variables de entorno
dotenv.config();

// Importar la aplicación Express
import app from './app';

const PORT = process.env.PORT || 3001;
const prisma = new PrismaClient();

// Función para conectar a la base de datos
const connectDatabase = async () => {
  try {
    await prisma.$connect();
    console.log('✅ Base de datos conectada exitosamente');
  } catch (error) {
    console.error('❌ Error al conectar con la base de datos:', error);
    process.exit(1);
  }
};

// Función para cerrar conexiones de forma elegante
const gracefulShutdown = async () => {
  console.log('\n🛑 Cerrando servidor...');
  
  try {
    await prisma.$disconnect();
    console.log('✅ Conexión a base de datos cerrada');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error al cerrar conexiones:', error);
    process.exit(1);
  }
};

// Iniciar el servidor
const startServer = async () => {
  await connectDatabase();
  
  const server = app.listen(PORT, () => {
    console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
    console.log(`📋 Documentación API: http://localhost:${PORT}/api/docs`);
  });

  // Manejar cierre elegante del servidor
  process.on('SIGTERM', gracefulShutdown);
  process.on('SIGINT', gracefulShutdown);
  
  return server;
};

// Ejecutar solo si este archivo es llamado directamente
if (require.main === module) {
  startServer().catch((error) => {
    console.error('❌ Error al iniciar el servidor:', error);
    process.exit(1);
  });
}

export default startServer;