import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClientTransportType } from '../../entities/client-transport-type.entity';
import { TransportType } from '../../entities/transport-type.entity';
import { TransportTypesController } from './transport-types.controller';
import { TransportTypesService } from './transport-types.service';

@Module({
  imports: [TypeOrmModule.forFeature([TransportType, ClientTransportType])],
  controllers: [TransportTypesController],
  providers: [TransportTypesService],
  exports: [TransportTypesService],
})
export class TransportTypesModule {}
