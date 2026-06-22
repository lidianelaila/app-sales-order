import { Column, CreateDateColumn, Entity, Index, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { ClientTransportType } from './client-transport-type.entity';
import { SalesOrder } from './sales-order.entity';
import { Expose } from 'class-transformer';

@Entity({ name: 'clients' })
@Index('idx_clients_document', ['document'])
export class Client {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Expose()
  get code(): string {
    return `CLI-${String(this.id).padStart(3, '0')}`
  }

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 30 })
  document: string;

  @Column({ type: 'varchar', length: 20 })
  status: string;

  @CreateDateColumn({ name: 'createdat', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updatedat', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @OneToMany(() => ClientTransportType, (clientTransportType) => clientTransportType.client)
  clientTransportTypes: ClientTransportType[];

  @OneToMany(() => SalesOrder, (salesOrder) => salesOrder.client)
  salesOrders: SalesOrder[];
}
