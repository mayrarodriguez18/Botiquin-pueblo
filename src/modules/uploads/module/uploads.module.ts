import { Module } from '@nestjs/common';
import { UploadsController } from '../controller/uploads.controller';
import { MulterModule } from '@nestjs/platform-express';
import { AuthModule } from '../../auth/module/auth.module';

@Module({
  imports: [
    MulterModule.register({}),
    AuthModule,
  ],
  controllers: [UploadsController],
})
export class UploadsModule {}
