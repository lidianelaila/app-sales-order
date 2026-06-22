import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditLog } from '../../entities/audit-log.entity';
import { Client } from '../../entities/client.entity';
import { ClientTransportType } from '../../entities/client-transport-type.entity';
import { DeliverySchedule } from '../../entities/delivery-schedule.entity';
import { Item } from '../../entities/item.entity';
import { SalesOrder } from '../../entities/sales-order.entity';
import { SalesOrderItem } from '../../entities/sales-order-item.entity';
import { TransportType } from '../../entities/transport-type.entity';
import { DatabaseSeederService } from './database-seeder.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Client,
      TransportType,
      ClientTransportType,
      Item,
      SalesOrder,
      SalesOrderItem,
      DeliverySchedule,
      AuditLog,
    ]),
  ],
  providers: [DatabaseSeederService],
})
export class DatabaseSeederModule {}
