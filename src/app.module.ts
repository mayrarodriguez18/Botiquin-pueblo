import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from './modules/auth/auth.module';
import { LotesModule } from './modules/lotes/lotes.module';
import { CategoriasModule } from './categorias/categorias.module'; 
import { CentrosSaludModule } from './modules/centros_salud/centros_salud.module';
import { InventarioCentrosModule } from './modules/inventario_centros/inventario_centros.module'; 

// AGREGA ESTA LÍNEA (Asegúrate de que la ruta al archivo sea la correcta)
import { MedicamentosModule } from './modules/medicamentos/medicamentos.module'; 
import { RolesModule } from './modules/roles/roles.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, 
    }),

    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: +(process.env.DB_PORT || 5432), 
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      autoLoadEntities: true, 
      synchronize: false,
    }),

    AuthModule,
    LotesModule,
    CategoriasModule,
    CentrosSaludModule,
    InventarioCentrosModule,
    MedicamentosModule, 
    RolesModule,// Ahora sí funcionará
  ],
})
export class AppModule {}