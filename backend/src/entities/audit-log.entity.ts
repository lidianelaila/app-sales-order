import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'auditlogs' })
@Index('idx_auditlogs_entity', ['entityName', 'entityId'])
@Index('idx_auditlogs_createdat', ['createdAt'])
export class AuditLog {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Column({ type: 'varchar', length: 100, name: 'entityname' })
  entityName: string;

  @Column({ type: 'bigint', name: 'entityid' })
  entityId: string;

  @Column({ type: 'varchar', length: 50 })
  action: string;

  @Column({ type: 'varchar', length: 150, name: 'actorname', default: 'Sistema' })
  actorName: string;

  @Column({ type: 'jsonb', nullable: true, name: 'oldvalue' })
  oldValue: object | null;

  @Column({ type: 'jsonb', nullable: true, name: 'newvalue' })
  newValue: object | null;

  @CreateDateColumn({ name: 'createdat', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;
}
