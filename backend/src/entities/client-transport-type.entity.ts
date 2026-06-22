import { Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { Client } from './client.entity';
import { TransportType } from './transport-type.entity';

@Entity({ name: 'clienttransporttypes' })
export class ClientTransportType {
  @PrimaryColumn({ type: 'bigint', name: 'clientid' })
  clientId: string;

  @PrimaryColumn({ type: 'bigint', name: 'transporttypeid' })
  transportTypeId: string;

  @ManyToOne(() => Client, (client) => client.clientTransportTypes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'clientid' })
  client: Client;

  @ManyToOne(() => TransportType, (transportType) => transportType.clientTransportTypes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'transporttypeid' })
  transportType: TransportType;
}
