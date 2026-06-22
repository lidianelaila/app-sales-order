import { Column, CreateDateColumn, Entity, Index, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { ClientTransportType } from './client-transport-type.entity';
import { SalesOrder } from './sales-order.entity';
import { Expose } from 'class-transformer';

@Entity({ name: 'transporttypes' })
export class TransportType {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Expose()
  get code(): string {
    return `TT-${String(this.id).padStart(3, '0')}`
  }

  @Column({ type: 'varchar', length: 255 })
  description: string;

  @Column({ type: 'varchar', length: 20 })
  status: string;

  @CreateDateColumn({ name: 'createdat', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updatedat', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @OneToMany(() => ClientTransportType, (clientTransportType) => clientTransportType.transportType)
  clientTransportTypes: ClientTransportType[];

  @OneToMany(() => SalesOrder, (salesOrder) => salesOrder.transportType)
  salesOrders: SalesOrder[];
}
