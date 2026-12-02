import {
  Injectable,
  OnModuleInit,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import { Distribucion } from '../entities/distribucion.entity';
import { DistribucionItem } from '../entities/distribucion-item.entity';
import { CentroSalud } from '../../auth/entities/centro-salud.entity';
import { InventarioCentro } from '../../lotes/entities/inventario-centro.entity';
import { Lote } from '../../lotes/entities/lote.entity';
import { DistribuirDto } from '../../lotes/dto/distribuir.dto';
import { ResponderDistribucionDto } from '../dto/responder-distribucion.dto';
import { MovimientosService } from '../../movimientos/services/movimientos.service';
import { User } from '../../auth/entities/user.entity';

@Injectable()
export class DistribucionesService implements OnModuleInit {
  private readonly logger = new Logger(DistribucionesService.name);

  constructor(
    private readonly dataSource: DataSource,
    private readonly movimientosService: MovimientosService,
  ) {}

  async onModuleInit() {
    try {
      await this.dataSource.query(`
        CREATE TABLE IF NOT EXISTS distribuciones (
          id_distribucion SERIAL PRIMARY KEY,
          id_centro_origen INTEGER,
          id_centro_destino INTEGER NOT NULL,
          id_usuario_envio INTEGER,
          estado VARCHAR(20) NOT NULL DEFAULT 'PENDIENTE',
          fecha_envio TIMESTAMP NOT NULL DEFAULT NOW(),
          fecha_respuesta TIMESTAMP,
          id_usuario_respuesta INTEGER,
          observacion TEXT
        )
      `);

      await this.dataSource.query(`
        CREATE TABLE IF NOT EXISTS distribucion_items (
          id_item_distribucion SERIAL PRIMARY KEY,
          id_distribucion INTEGER NOT NULL,
          id_inventario INTEGER NOT NULL,
          id_lote INTEGER NOT NULL,
          id_medicamento INTEGER NOT NULL,
          nombre_medicamento VARCHAR(150),
          codigo_lote VARCHAR(100),
          cantidad_enviada INTEGER NOT NULL,
          estado VARCHAR(20) NOT NULL DEFAULT 'PENDIENTE',
          motivo_rechazo VARCHAR(30),
          observacion TEXT
        )
      `);
    } catch (error) {
      this.logger.warn(
        `No se pudieron crear/verificar las tablas de distribuciones: ${error.message}. Revisa permisos de la BD.`,
      );
    }
  }

  async crear(dto: DistribuirDto, userId?: number) {
    const centro = await this.dataSource.getRepository(CentroSalud).findOne({
      where: { id_centro: dto.id_centro_destino },
    });
    if (!centro) {
      throw new NotFoundException(`Centro de salud con ID ${dto.id_centro_destino} no encontrado`);
    }

    const inventarioRepository = this.dataSource.getRepository(InventarioCentro);
    const loteRepository = this.dataSource.getRepository(Lote);
    const items: Partial<DistribucionItem>[] = [];
    let idCentroOrigen: number | null = null;

    for (const item of dto.items) {
      const inventario = await inventarioRepository.findOne({
        where: { id_inventario: item.id_inventario },
        relations: ['lote'],
      });

      if (!inventario) {
        throw new NotFoundException(`Inventario con ID ${item.id_inventario} no encontrado`);
      }
      if (inventario.estado === 'VENCIDO') {
        throw new BadRequestException('No se puede distribuir un medicamento vencido');
      }
      if (inventario.stock_actual < item.cantidad) {
        throw new BadRequestException(
          `Stock insuficiente en el lote ${inventario.lote?.codigo_lote ?? 'N/A'}. Disponible: ${inventario.stock_actual}`,
        );
      }
      if (inventario.id_centro === dto.id_centro_destino) {
        throw new BadRequestException('El centro destino no puede ser el mismo que el origen');
      }

      if (idCentroOrigen === null) idCentroOrigen = inventario.id_centro;

      const lote = await loteRepository.findOne({
        where: { id_lote: inventario.id_lote },
        relations: ['medicamento'],
      });

      items.push({
        id_inventario: inventario.id_inventario,
        id_lote: inventario.id_lote,
        id_medicamento: lote?.id_medicamento ?? 0,
        nombre_medicamento: lote?.medicamento?.nombre ?? 'Medicamento',
        codigo_lote: lote?.codigo_lote ?? null,
        cantidad_enviada: item.cantidad,
        estado: 'PENDIENTE',
      });
    }

    const distribucion = this.dataSource.getRepository(Distribucion).create({
      id_centro_origen: idCentroOrigen,
      id_centro_destino: dto.id_centro_destino,
      id_usuario_envio: userId ?? null,
      estado: 'PENDIENTE',
      items: items as unknown as DistribucionItem[],
    });

    await this.dataSource.getRepository(Distribucion).save(distribucion);

    return {
      message: `Distribución enviada al centro ${centro.nombre}. Esperando confirmación del admin médico.`,
      id_distribucion: distribucion.id_distribucion,
      estado: 'PENDIENTE',
      items: distribucion.items.length,
    };
  }

  async findAll(centroId?: number) {
    const where: any = {};
    if (centroId) where.id_centro_destino = centroId;

    return this.dataSource.getRepository(Distribucion).find({
      where,
      relations: ['items', 'centroOrigen', 'centroDestino'],
      order: { fecha_envio: 'DESC' },
    });
  }

  async findOne(id: number, centroId?: number, esGeneral = false) {
    const distribucion = await this.dataSource.getRepository(Distribucion).findOne({
      where: { id_distribucion: id },
      relations: ['items', 'centroOrigen', 'centroDestino'],
    });

    if (!distribucion) {
      throw new NotFoundException(`Distribución con ID ${id} no encontrada`);
    }
    if (!esGeneral && centroId && distribucion.id_centro_destino !== centroId) {
      throw new ForbiddenException('Esta distribución no pertenece a tu centro');
    }

    return distribucion;
  }

  async responder(id: number, dto: ResponderDistribucionDto, user: User) {
    const distribucion = await this.dataSource.getRepository(Distribucion).findOne({
      where: { id_distribucion: id },
      relations: ['items'],
    });

    if (!distribucion) {
      throw new NotFoundException(`Distribución con ID ${id} no encontrada`);
    }
    if (distribucion.estado !== 'PENDIENTE') {
      throw new BadRequestException('Esta distribución ya fue respondida');
    }
    if (user?.id_centro !== distribucion.id_centro_destino) {
      throw new ForbiddenException('Solo el admin médico del centro destino puede responder');
    }

    const respuestas = new Map(
      dto.items.map((respuesta) => [respuesta.id_item_distribucion, respuesta]),
    );

    if (respuestas.size !== distribucion.items.length) {
      throw new BadRequestException('Debes responder todos los medicamentos de la distribución');
    }

    for (const item of distribucion.items) {
      const respuesta = respuestas.get(item.id_item_distribucion);
      if (!respuesta) {
        throw new BadRequestException('Debes responder todos los medicamentos de la distribución');
      }
      if (respuesta.estado === 'RECHAZADO' && !respuesta.motivo_rechazo) {
        throw new BadRequestException('Indica el motivo por el que rechazas cada medicamento');
      }
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      for (const item of distribucion.items) {
        const respuesta = respuestas.get(item.id_item_distribucion)!;
        item.observacion = respuesta.observacion ?? null;

        if (respuesta.estado === 'RECHAZADO') {
          item.estado = 'RECHAZADO';
          item.motivo_rechazo = respuesta.motivo_rechazo ?? 'OTRO';
          continue;
        }

        const origen = await queryRunner.manager.findOne(InventarioCentro, {
          where: { id_inventario: item.id_inventario },
        });
        if (!origen) {
          throw new NotFoundException(`Inventario de origen con ID ${item.id_inventario} no encontrado`);
        }
        if (origen.stock_actual < item.cantidad_enviada) {
          throw new BadRequestException(
            `El stock de origen cambió. Disponible: ${origen.stock_actual}, enviado: ${item.cantidad_enviada}`,
          );
        }

        origen.stock_actual -= item.cantidad_enviada;
        if (origen.stock_actual <= 0) origen.estado = 'AGOTADO';
        await queryRunner.manager.save(origen);

        let destino = await queryRunner.manager.findOne(InventarioCentro, {
          where: {
            id_centro: distribucion.id_centro_destino,
            id_lote: item.id_lote,
          },
        });

        if (destino) {
          if (destino.estado === 'VENCIDO') destino.estado = 'ACTIVO';
          destino.stock_actual += item.cantidad_enviada;
        } else {
          destino = queryRunner.manager.create(InventarioCentro, {
            id_centro: distribucion.id_centro_destino,
            id_lote: item.id_lote,
            stock_actual: item.cantidad_enviada,
            stock_minimo_alerta: 10,
            estado: 'ACTIVO',
          });
        }
        await queryRunner.manager.save(destino);

        await this.movimientosService.crearConManager(queryRunner.manager, {
          tipo: 'SALIDA',
          id_inventario: origen.id_inventario,
          id_lote: item.id_lote,
          id_medicamento: item.id_medicamento,
          id_centro: origen.id_centro,
          id_centro_destino: distribucion.id_centro_destino,
          cantidad: item.cantidad_enviada,
          id_usuario: user.id_user,
          descripcion: `Distribución aceptada hacia centro ${distribucion.id_centro_destino}`,
        });

        await this.movimientosService.crearConManager(queryRunner.manager, {
          tipo: 'ENTRADA',
          id_inventario: destino.id_inventario,
          id_lote: item.id_lote,
          id_medicamento: item.id_medicamento,
          id_centro: distribucion.id_centro_destino,
          id_centro_origen: origen.id_centro,
          cantidad: item.cantidad_enviada,
          id_usuario: user.id_user,
          descripcion: 'Distribución recibida y aceptada',
        });

        item.estado = 'ACEPTADO';
        item.motivo_rechazo = null;
      }

      const estados = distribucion.items.map((item) => item.estado);
      distribucion.estado = estados.every((estado) => estado === 'ACEPTADO')
        ? 'ACEPTADA'
        : estados.every((estado) => estado === 'RECHAZADO')
          ? 'RECHAZADA'
          : 'PARCIAL';
      distribucion.fecha_respuesta = new Date();
      distribucion.id_usuario_respuesta = user.id_user;
      distribucion.observacion = dto.observacion ?? null;

      await queryRunner.manager.save(distribucion.items);
      await queryRunner.manager.save(distribucion);
      await queryRunner.commitTransaction();

      return {
        message: 'Respuesta registrada correctamente',
        estado: distribucion.estado,
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
