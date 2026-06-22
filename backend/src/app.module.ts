import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { config } from 'dotenv';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuditLog } from './entities/audit-log.entity';
import { Client } from './entities/client.entity';
import { ClientTransportType } from './entities/client-transport-type.entity';
import { DeliverySchedule } from './entities/delivery-schedule.entity';
import { Item } from './entities/item.entity';
import { SalesOrder } from './entities/sales-order.entity';
import { SalesOrderItem } from './entities/sales-order-item.entity';
import { TransportType } from './entities/transport-type.entity';
import { ClientsModule } from './modules/clients/clients.module';
import { TransportTypesModule } from './modules/transport-types/transport-types.module';
import { ItemsModule } from './modules/items/items.module';
import { SalesOrdersModule } from './modules/sales-orders/sales-orders.module';
import { DeliverySchedulesModule } from './modules/delivery-schedules/delivery-schedules.module';
import { DatabaseSeederModule } from './modules/database-seeder/database-seeder.module';

config();

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST ?? 'localhost',
      port: parseInt(process.env.DB_PORT ?? '5432', 10),
      username: process.env.DB_USER ?? 'postgres',
      password: process.env.DB_PASS ?? 'postgres',
      database: process.env.DB_NAME ?? 'salesorder',
      synchronize: false,
      logging: false,
      entities: [
        Client,
        TransportType,
        ClientTransportType,
        Item,
        SalesOrder,
        SalesOrderItem,
        DeliverySchedule,
        AuditLog,
      ],
      migrations: [__dirname + '/migrations/*{.ts,.js}'],
      migrationsTableName: 'migrations',
    }),
    ClientsModule,
    TransportTypesModule,
    ItemsModule,
    SalesOrdersModule,
    DeliverySchedulesModule,
    DatabaseSeederModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
