import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { SalesOrder } from './sales-order.entity';

@Entity({ name: 'deliveryschedules' })
@Index('idx_deliveryschedules_salesorder', ['salesOrderId'])
@Index('idx_deliveryschedules_deliverydate', ['deliveryDate'])
export class DeliverySchedule {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Column({ type: 'bigint', name: 'salesorderid' })
  salesOrderId: string;

  @Column({ type: 'date', name: 'deliverydate' })
  deliveryDate: string;

  @Column({ type: 'time', name: 'windowsstart' })
  windowsStart: string;

  @Column({ type: 'time', name: 'windowend' })
  windowEnd: string;

  @Column({ type: 'boolean', default: false })
  confirmed: boolean;

  @CreateDateColumn({ name: 'createdat', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updatedat', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @ManyToOne(() => SalesOrder, (salesOrder) => salesOrder.deliverySchedules, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'salesorderid' })
  salesOrder: SalesOrder;
}
