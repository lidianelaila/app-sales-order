import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DeliverySchedule } from '../../entities/delivery-schedule.entity';
import { SalesOrder } from '../../entities/sales-order.entity';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { CreateDeliveryScheduleDto } from './dto/create-delivery-schedule.dto';
import { UpdateDeliveryScheduleDto } from './dto/update-delivery-schedule.dto';

@Injectable()
export class DeliverySchedulesService {
  constructor(
    @InjectRepository(DeliverySchedule)
    private readonly deliveryScheduleRepository: Repository<DeliverySchedule>,
    @InjectRepository(SalesOrder)
    private readonly salesOrderRepository: Repository<SalesOrder>,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async create(
    createDeliveryScheduleDto: CreateDeliveryScheduleDto,
    actorName?: string,
  ): Promise<DeliverySchedule> {
    const salesOrder = await this.salesOrderRepository.findOne({
      where: { id: createDeliveryScheduleDto.salesOrderId },
    });

    if (!salesOrder) {
      throw new BadRequestException(
        `Sales order with ID ${createDeliveryScheduleDto.salesOrderId} not found`,
      );
    }

    this.validateTimeWindow(
      createDeliveryScheduleDto.windowsStart,
      createDeliveryScheduleDto.windowEnd,
    );

    const deliverySchedule = this.deliveryScheduleRepository.create({
      ...createDeliveryScheduleDto,
      confirmed: createDeliveryScheduleDto.confirmed ?? false,
    });

    const savedSchedule = await this.deliveryScheduleRepository.save(deliverySchedule);
    const createdSchedule = await this.findOne(savedSchedule.id);

    await this.auditLogsService.create({
      entityName: 'SalesOrder',
      entityId: createdSchedule.salesOrderId,
      action: 'SCHEDULE_CREATED',
      actorName,
      oldValue: null,
      newValue: this.toAuditValue(createdSchedule),
    });

    return createdSchedule;
  }

  async findAll(): Promise<DeliverySchedule[]> {
    return await this.deliveryScheduleRepository.find({
      relations: ['salesOrder', 'salesOrder.client', 'salesOrder.transportType'],
      order: {
        deliveryDate: 'ASC',
        windowsStart: 'ASC',
      },
    });
  }

  async findBySalesOrder(salesOrderId: string): Promise<DeliverySchedule[]> {
    const salesOrder = await this.salesOrderRepository.findOne({
      where: { id: salesOrderId },
    });

    if (!salesOrder) {
      throw new NotFoundException(`Sales order with ID ${salesOrderId} not found`);
    }

    return await this.deliveryScheduleRepository.find({
      where: { salesOrderId },
      relations: ['salesOrder', 'salesOrder.client', 'salesOrder.transportType'],
      order: {
        deliveryDate: 'ASC',
        windowsStart: 'ASC',
      },
    });
  }

  async findOne(id: string): Promise<DeliverySchedule> {
    const deliverySchedule = await this.deliveryScheduleRepository.findOne({
      where: { id },
      relations: ['salesOrder', 'salesOrder.client', 'salesOrder.transportType'],
    });

    if (!deliverySchedule) {
      throw new NotFoundException(`Delivery schedule with ID ${id} not found`);
    }

    return deliverySchedule;
  }

  async update(
    id: string,
    updateDeliveryScheduleDto: UpdateDeliveryScheduleDto,
    actorName?: string,
  ): Promise<DeliverySchedule> {
    const deliverySchedule = await this.findOne(id);
    const oldValue = this.toAuditValue(deliverySchedule);

    const windowsStart = updateDeliveryScheduleDto.windowsStart ?? deliverySchedule.windowsStart;
    const windowEnd = updateDeliveryScheduleDto.windowEnd ?? deliverySchedule.windowEnd;
    this.validateTimeWindow(windowsStart, windowEnd);

    Object.assign(deliverySchedule, updateDeliveryScheduleDto);
    deliverySchedule.updatedAt = new Date();

    await this.deliveryScheduleRepository.save(deliverySchedule);
    const updatedSchedule = await this.findOne(id);

    await this.auditLogsService.create({
      entityName: 'SalesOrder',
      entityId: updatedSchedule.salesOrderId,
      action: 'SCHEDULE_UPDATED',
      actorName,
      oldValue,
      newValue: this.toAuditValue(updatedSchedule),
    });

    return updatedSchedule;
  }

  async confirm(id: string, actorName?: string): Promise<DeliverySchedule> {
    const deliverySchedule = await this.findOne(id);
    const oldValue = this.toAuditValue(deliverySchedule);

    deliverySchedule.confirmed = true;
    deliverySchedule.updatedAt = new Date();
    await this.deliveryScheduleRepository.save(deliverySchedule);

    const confirmedSchedule = await this.findOne(id);

    await this.auditLogsService.create({
      entityName: 'SalesOrder',
      entityId: confirmedSchedule.salesOrderId,
      action: 'SCHEDULE_CONFIRMED',
      actorName,
      oldValue,
      newValue: this.toAuditValue(confirmedSchedule),
    });

    return confirmedSchedule;
  }

  async remove(id: string, actorName?: string): Promise<void> {
    const deliverySchedule = await this.findOne(id);
    const oldValue = this.toAuditValue(deliverySchedule);

    await this.deliveryScheduleRepository.remove(deliverySchedule);

    await this.auditLogsService.create({
      entityName: 'SalesOrder',
      entityId: deliverySchedule.salesOrderId,
      action: 'SCHEDULE_CANCELLED',
      actorName,
      oldValue,
      newValue: null,
    });
  }

  private validateTimeWindow(windowsStart: string, windowEnd: string): void {
    if (windowsStart >= windowEnd) {
      throw new BadRequestException('Window start must be before window end');
    }
  }

  private toAuditValue(deliverySchedule: DeliverySchedule): object {
    return {
      id: deliverySchedule.id,
      salesOrderId: deliverySchedule.salesOrderId,
      deliveryDate: deliverySchedule.deliveryDate,
      windowsStart: deliverySchedule.windowsStart,
      windowEnd: deliverySchedule.windowEnd,
      confirmed: deliverySchedule.confirmed,
    };
  }
}
