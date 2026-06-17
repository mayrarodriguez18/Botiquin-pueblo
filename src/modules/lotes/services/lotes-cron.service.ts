import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThan, Repository, Between, DataSource } from 'typeorm';
import { Lote } from '../entities/lote.entity';
import { InventarioCentro } from '../entities/inventario-centro.entity';

@Injectable()
export class LotesCronService {
  private readonly logger = new Logger(LotesCronService.name);

  constructor(
    @InjectRepository(Lote)
    private loteRepository: Repository<Lote>,
    @InjectRepository(InventarioCentro)
    private inventarioRepository: Repository<InventarioCentro>,
    private dataSource: DataSource,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleCron() {
    this.logger.debug('Revisando lotes próximos a vencer y vencidos...');
    
    try {
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);
      
      const fechaLimite = new Date(hoy);
      fechaLimite.setMonth(fechaLimite.getMonth() + 3);

      const lotesPorVencer = await this.loteRepository.find({
        where: { fecha_vencimiento: Between(hoy, fechaLimite) },
      });
      if (lotesPorVencer.length > 0) {
        this.logger.warn(`Se encontraron ${lotesPorVencer.length} lotes próximos a vencer.`);
      }

      const lotesVencidos = await this.loteRepository.find({
        where: { fecha_vencimiento: LessThan(hoy) },
      });

      if (lotesVencidos.length > 0) {
        this.logger.warn(`Marcando ${lotesVencidos.length} lotes como VENCIDOS...`);

        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
          for (const lote of lotesVencidos) {
            await queryRunner.manager.update(
              InventarioCentro,
              { id_lote: lote.id_lote, estado: 'ACTIVO' },
              { estado: 'VENCIDO', stock_actual: 0 }
            );
          }
          await queryRunner.commitTransaction();
          this.logger.log(`${lotesVencidos.length} lotes marcados como VENCIDOS exitosamente.`);
        } catch (err) {
          await queryRunner.rollbackTransaction();
          this.logger.error('Error al marcar lotes vencidos:', err.message);
        } finally {
          await queryRunner.release();
        }
      }
    } catch (error) {
      this.logger.error('Error en el cron de vencimientos:', error.message);
    }
  }
}