import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 1. IMPORTANTE: Habilitamos CORS de forma explícita para evitar bloqueos
  // entre el puerto 3000 (Next.js) y el 3002 (NestJS)
  app.enableCors({
    origin: '*', // Permite peticiones desde cualquier origen
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  // 2. Definimos el prefijo global para la API
  app.setGlobalPrefix('api/v1');
  
  // 3. Activamos validaciones automáticas
  app.useGlobalPipes(
    new ValidationPipe({ 
      whitelist: true, 
      forbidNonWhitelisted: true 
    }),
  );

  // 4. Servidor escuchando en el puerto 3002
  await app.listen(3002);
  console.log(`🚀 Backend corriendo en: http://localhost:3002/api/v1`);
}

void bootstrap().catch((error) => {
  console.error("❌ Error al iniciar el servidor:", error);
  process.exit(1);
});