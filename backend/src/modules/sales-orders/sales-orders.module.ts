import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Client } from '../../entities/client.entity';
import { ClientTransportType } from '../../entities/client-transport-type.entity';
import { Item } from '../../entities/item.entity';
import { SalesOrder } from '../../entities/sales-order.entity';
import { SalesOrderItem } from '../../entities/sales-order-item.entity';
import { TransportType } from '../../entities/transport-type.entity';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { SalesOrdersController } from './sales-orders.controller';
import { SalesOrdersService } from './sales-orders.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      SalesOrder,
      SalesOrderItem,
      Client,
      TransportType,
      ClientTransportType,
      Item,
    ]),
    AuditLogsModule,
  ],
  controllers: [SalesOrdersController],
  providers: [SalesOrdersService],
})
export class SalesOrdersModule {}
