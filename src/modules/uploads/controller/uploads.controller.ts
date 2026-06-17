import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  Get,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { Auth } from '../../auth/decorators/auth.decorator';
import { ValidRoles } from '../../auth/interfaces';

const uploadDir = join(process.cwd(), 'uploads');

function ensureUploadDir() {
  if (!existsSync(uploadDir)) {
    mkdirSync(uploadDir, { recursive: true });
  }
}

@Controller('uploads')
export class UploadsController {
  @Post('logo')
  @Auth(ValidRoles.ADMINGENERAL)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          ensureUploadDir();
          cb(null, uploadDir);
        },
        filename: (_req, file, cb) => {
          const ext = extname(file.originalname);
          cb(null, `logo${ext}`);
        },
      }),
      fileFilter: (_req, file, cb) => {
        if (!file.mimetype.match(/^image\/(png|jpeg|jpg|gif|webp)$/)) {
          cb(new Error('Solo se permiten imágenes (PNG, JPG, GIF, WEBP)'), false);
          return;
        }
        cb(null, true);
      },
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  uploadLogo(@UploadedFile() file: { filename: string; path: string; mimetype: string; originalname: string; size: number }) {
    if (!file) {
      throw new BadRequestException('No se envió ningún archivo');
    }
    return {
      message: 'Logo subido correctamente',
      url: `/uploads/${file.filename}`,
      filename: file.filename,
    };
  }

  @Get('logo-url')
  getLogoUrl() {
    ensureUploadDir();
    const files = ['logo.png', 'logo.jpg', 'logo.jpeg', 'logo.gif', 'logo.webp'];
    for (const f of files) {
      const p = join(uploadDir, f);
      if (existsSync(p)) {
        return { url: `/uploads/${f}` };
      }
    }
    return { url: null };
  }
}