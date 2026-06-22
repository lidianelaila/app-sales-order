import { Injectable, BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Client } from '../../entities/client.entity';
import { ClientTransportType } from '../../entities/client-transport-type.entity';
import { Item } from '../../entities/item.entity';
import { SalesOrder } from '../../entities/sales-order.entity';
import { SalesOrderItem } from '../../entities/sales-order-item.entity';
import { TransportType } from '../../entities/transport-type.entity';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { CreateSalesOrderDto } from './dto/create-sales-order.dto';
import { UpdateSalesOrderDto } from './dto/update-sales-order.dto';

@Injectable()
export class SalesOrdersService {
  private readonly allowedTransitions: Record<string, string[]> = {
    CRIADA: ['PLANEJADA'],
    PLANEJADA: ['AGENDADA'],
    AGENDADA: ['PLANEJADA', 'EM_TRANSPORTE'],
    EM_TRANSPORTE: ['ENTREGUE'],
    ENTREGUE: [],
  };

  constructor(
    @InjectRepository(SalesOrder)
    private readonly salesOrderRepository: Repository<SalesOrder>,
    @InjectRepository(SalesOrderItem)
    private readonly salesOrderItemRepository: Repository<SalesOrderItem>,
    @InjectRepository(Client)
    private readonly clientRepository: Repository<Client>,
    @InjectRepository(TransportType)
    private readonly transportTypeRepository: Repository<TransportType>,
    @InjectRepository(ClientTransportType)
    private readonly clientTransportTypeRepository: Repository<ClientTransportType>,
    @InjectRepository(Item)
    private readonly itemRepository: Repository<Item>,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async create(createSalesOrderDto: CreateSalesOrderDto, actorName?: string): Promise<SalesOrder> {
    const { clientId, transportTypeId, status, observation, items } = createSalesOrderDto;

    const client = await this.clientRepository.findOne({ where: { id: clientId } });
    if (!client) {
      throw new BadRequestException(`Client with ID ${clientId} not found`);
    }

    const transportType = await this.transportTypeRepository.findOne({ where: { id: transportTypeId } });
    if (!transportType) {
      throw new BadRequestException(`Transport type with ID ${transportTypeId} not found`);
    }

    // const authorized = await this.clientTransportTypeRepository.findOne({
    //   where: { clientId, transportTypeId },
    // });
    // if (!authorized) {
    //   throw new BadRequestException('Transport type is not authorized for this client');
    // }

    // const existingOrder = await this.salesOrderRepository.findOne({
    //   where: { id },
    // });
    // if (existingOrder) {
    //   throw new ConflictException('Sales order with this ID already exists');
    // }

    const itemIds = items.map((item) => item.itemId);
    const foundItems = await this.itemRepository.find({
      where: { id: In(itemIds) },
    });

    if (foundItems.length !== itemIds.length) {
      const foundIds = foundItems.map((item) => item.id);
      const missingIds = itemIds.filter((id) => !foundIds.includes(id));
      throw new BadRequestException(`Item(s) not found: ${missingIds.join(', ')}`);
    }

    const salesOrder = this.salesOrderRepository.create({
      clientId,
      transportTypeId,
      status,
      observation: observation?.trim() || null,
    });

    const savedOrder = await this.salesOrderRepository.save(salesOrder);

    const salesOrderItems = items.map((item) =>
      this.salesOrderItemRepository.create({
        salesOrderId: savedOrder.id,
        itemId: item.itemId,
        quantity: item.quantity,
      }),
    );

    await this.salesOrderItemRepository.save(salesOrderItems);

    const createdOrder = await this.salesOrderRepository.findOne({
      where: { id: savedOrder.id },
      relations: ['items', 'client', 'transportType', 'deliverySchedules'],
    });

    await this.auditLogsService.create({
      entityName: 'SalesOrder',
      entityId: savedOrder.id,
      action: 'SALES_ORDER_CREATED',
      actorName,
      oldValue: null,
      newValue: {
        id: savedOrder.id,
        clientId,
        transportTypeId,
        status,
        observation: observation?.trim() || null,
        items,
      },
    });

    return createdOrder;
  }

  async findAll(): Promise<SalesOrder[]> {
    return await this.salesOrderRepository.find({
      relations: ['items', 'client', 'transportType', 'deliverySchedules'],
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async findOne(id: string): Promise<SalesOrder> {
    const salesOrder = await this.salesOrderRepository.findOne({
      where: { id },
      relations: ['items.item', 'items', 'client', 'transportType', 'deliverySchedules'],
    });

    if (!salesOrder) {
      throw new NotFoundException(`Sales order with ID ${id} not found`);
    }

    return salesOrder;
  }

  async findAuditLogs(id: string) {
    await this.findOne(id);
    return await this.auditLogsService.findBySalesOrder(id);
  }

  async update(id: string, updateSalesOrderDto: UpdateSalesOrderDto, actorName?: string): Promise<SalesOrder> {
    const salesOrder = await this.findOne(id);

    if (
      updateSalesOrderDto.status &&
      updateSalesOrderDto.status.toUpperCase() !== salesOrder.status.toUpperCase()
    ) {
      throw new BadRequestException('Use the status endpoint to update sales order status');
    }

    if (
      updateSalesOrderDto.clientId &&
      String(updateSalesOrderDto.clientId) !== String(salesOrder.clientId)
    ) {
      const client = await this.clientRepository.findOne({
        where: { id: updateSalesOrderDto.clientId },
      });

      if (!client) {
        throw new BadRequestException(`Client with ID ${updateSalesOrderDto.clientId} not found`);
      }
    }

    if (
      updateSalesOrderDto.transportTypeId &&
      String(updateSalesOrderDto.transportTypeId) !== String(salesOrder.transportTypeId)
    ) {
      const transportType = await this.transportTypeRepository.findOne({
        where: { id: updateSalesOrderDto.transportTypeId },
      });

      if (!transportType) {
        throw new BadRequestException(
          `Transport type with ID ${updateSalesOrderDto.transportTypeId} not found`,
        );
      }

      const oldTransportTypeId = salesOrder.transportTypeId;
      salesOrder.transportTypeId = updateSalesOrderDto.transportTypeId;
      salesOrder.updatedAt = new Date();
      await this.salesOrderRepository.save(salesOrder);

      await this.auditLogsService.create({
        entityName: 'SalesOrder',
        entityId: id,
        action: 'TRANSPORT_CHANGED',
        actorName,
        oldValue: { transportTypeId: oldTransportTypeId },
        newValue: { transportTypeId: updateSalesOrderDto.transportTypeId },
      });
    }

    if (updateSalesOrderDto.observation !== undefined) {
      const nextObservation = updateSalesOrderDto.observation?.trim() || null;

      if (nextObservation !== salesOrder.observation) {
        const oldObservation = salesOrder.observation;
        salesOrder.observation = nextObservation;
        salesOrder.updatedAt = new Date();
        await this.salesOrderRepository.save(salesOrder);

        await this.auditLogsService.create({
          entityName: 'SalesOrder',
          entityId: id,
          action: 'OBSERVATION_CHANGED',
          actorName,
          oldValue: { observation: oldObservation },
          newValue: { observation: nextObservation },
        });
      }
    }

    return await this.findOne(id);
  }

  async updateStatus(id: string, status: string, actorName?: string): Promise<SalesOrder> {
    const salesOrder = await this.findOne(id);
    const currentStatus = salesOrder.status.toUpperCase();
    const nextStatus = status.toUpperCase();
    const allowedStatuses = this.allowedTransitions[currentStatus] ?? [];

    if (!allowedStatuses.includes(nextStatus)) {
      throw new BadRequestException(
        `Cannot update sales order status from ${currentStatus} to ${nextStatus}`,
      );
    }

    salesOrder.status = nextStatus;
    salesOrder.updatedAt = new Date();
    await this.salesOrderRepository.save(salesOrder);

    await this.auditLogsService.create({
      entityName: 'SalesOrder',
      entityId: id,
      action: 'STATUS_CHANGED',
      actorName,
      oldValue: { status: currentStatus },
      newValue: { status: nextStatus },
    });

    return await this.findOne(id);
  }
}
