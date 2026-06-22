import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DeliverySchedule } from '../../entities/delivery-schedule.entity';
import { SalesOrder } from '../../entities/sales-order.entity';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { DeliverySchedulesController } from './delivery-schedules.controller';
import { DeliverySchedulesService } from './delivery-schedules.service';

@Module({
  imports: [TypeOrmModule.forFeature([DeliverySchedule, SalesOrder]), AuditLogsModule],
  controllers: [DeliverySchedulesController],
  providers: [DeliverySchedulesService],
})
export class DeliverySchedulesModule {}
