import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from '../../entities/audit-log.entity';

export interface CreateAuditLogInput {
  entityName: string;
  entityId: string;
  action: string;
  actorName?: string;
  oldValue?: object | null;
  newValue?: object | null;
}

@Injectable()
export class AuditLogsService {
  private readonly defaultActorName = 'Sistema';

  constructor(
    @InjectRepository(AuditLog)
    private readonly auditLogRepository: Repository<AuditLog>,
  ) {}

  async create(input: CreateAuditLogInput): Promise<AuditLog> {
    const auditLog = this.auditLogRepository.create({
      entityName: input.entityName,
      entityId: input.entityId,
      action: input.action,
      actorName: input.actorName?.trim() || this.defaultActorName,
      oldValue: input.oldValue ?? null,
      newValue: input.newValue ?? null,
    });

    return await this.auditLogRepository.save(auditLog);
  }

  async findBySalesOrder(salesOrderId: string): Promise<AuditLog[]> {
    return await this.auditLogRepository.find({
      where: {
        entityName: 'SalesOrder',
        entityId: salesOrderId,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }
}
