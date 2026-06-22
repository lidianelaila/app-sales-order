import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Client } from './client.entity';
import { TransportType } from './transport-type.entity';
import { DeliverySchedule } from './delivery-schedule.entity';
import { SalesOrderItem } from './sales-order-item.entity';
import { Expose } from 'class-transformer';

@Entity({ name: 'salesorders' })
@Index('idx_salesorders_client', ['clientId'])
@Index('idx_salesorders_transporttype', ['transportTypeId'])
export class SalesOrder {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Expose()
  get code(): string {
    return `OV-${String(this.id).padStart(3, '0')}`
  }

  @Column({ type: 'bigint', name: 'clientid' })
  clientId: string;

  @Column({ type: 'bigint', name: 'transporttypeid' })
  transportTypeId: string;

  @Column({ type: 'varchar', length: 20 })
  status: string;

  @Column({ type: 'text', nullable: true })
  observation: string | null;

  @CreateDateColumn({ name: 'createdat', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updatedat', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @ManyToOne(() => Client, (client) => client.salesOrders, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'clientid' })
  client: Client;

  @ManyToOne(() => TransportType, (transportType) => transportType.salesOrders, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'transporttypeid' })
  transportType: TransportType;

  @OneToMany(() => SalesOrderItem, (salesOrderItem) => salesOrderItem.salesOrder)
  items: SalesOrderItem[];

  @OneToMany(() => DeliverySchedule, (deliverySchedule) => deliverySchedule.salesOrder)
  deliverySchedules: DeliverySchedule[];
}
