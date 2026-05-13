import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';


import { AuthModule } from './modules/auth/auth.module';
import { LotesModule } from './modules/lotes/lotes.module';
import { CategoriasModule } from './categorias/categorias.module'; 
import { CentrosSaludModule } from './modules/centros_salud/centros_salud.module';
import { InventarioCentrosModule } from './modules/inventario_centros/inventario_centros.module'; 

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
      synchronize: true, 
    }),

    
    AuthModule,
    LotesModule,
    CategoriasModule,
    CentrosSaludModule,
    InventarioCentrosModule,
  ],
})
export class AppModule {}