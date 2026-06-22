import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Item } from './item.entity';
import { SalesOrder } from './sales-order.entity';

@Entity({ name: 'salesorderitems' })
export class SalesOrderItem {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Column({ type: 'bigint', name: 'salesorderid' })
  salesOrderId: string;

  @Column({ type: 'bigint', name: 'itemid' })
  itemId: string;

  @Column({ type: 'numeric', precision: 18, scale: 2 })
  quantity: number;

  @CreateDateColumn({ name: 'createdat', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updatedat', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @ManyToOne(() => SalesOrder, (salesOrder) => salesOrder.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'salesorderid' })
  salesOrder: SalesOrder;

  @ManyToOne(() => Item, (item) => item.salesOrderItems, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'itemid' })
  item: Item;
}
