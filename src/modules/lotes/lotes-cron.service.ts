
import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThan, Repository } from 'typeorm';
import { Lote } from './entities/lote.entity';

@Injectable()
export class LotesCronService {
  private readonly logger = new Logger(LotesCronService.name);

  constructor(
    @InjectRepository(Lote)
    private loteRepository: Repository<Lote>,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleCron() {
    this.logger.debug('Revisando lotes próximos a vencer...');
    
    const fechaLimite = new Date();
    fechaLimite.setMonth(fechaLimite.getMonth() + 3); 

    const lotesPorVencer = await this.loteRepository.find({
      where: {
        fecha_vencimiento: LessThan(fechaLimite),
      }
    });

    
    this.logger.warn(`Se encontraron ${lotesPorVencer.length} lotes próximos a vencer.`);
  }
}