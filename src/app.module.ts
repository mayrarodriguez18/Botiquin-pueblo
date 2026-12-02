import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { LotesModule } from './modules/lotes/module/lotes.module';
import { CategoriasModule } from './modules/categorias/module/categorias.module'; 
import { CentrosSaludModule } from './modules/centros_salud/module/centros_salud.module';
import { InventarioCentrosModule } from './modules/inventario_centros/module/inventario_centros.module';
 


import { MedicamentosModule } from './modules/medicamentos/module/medicamentos.module'; 
import { RolesModule } from './modules/roles/module/roles.module';
import { AuthModule } from './modules/auth/module/auth.module';
import { ReportesModule } from './modules/reportes/module/reportes.module';
import { UploadsModule } from './modules/uploads/module/uploads.module';
import { MovimientosModule } from './modules/movimientos/module/movimientos.module';
import { DistribucionesModule } from './modules/distribuciones/module/distribuciones.module';



@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, 
    }),

    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: +(process.env.DB_PORT || 5435), 
      username: process.env.DB_USERNAME || 'admin',
      password: process.env.DB_PASSWORD || 'secret123',
      database: process.env.DB_NAME || 'botiquin',
   
      autoLoadEntities: true,
      synchronize: false,
    }),

    AuthModule,
    LotesModule,
    CategoriasModule,
    CentrosSaludModule,
    InventarioCentrosModule,
    MedicamentosModule, 
    RolesModule,
    ReportesModule,
    UploadsModule,
    MovimientosModule,
    DistribucionesModule,
  ],
})
export class AppModule {}