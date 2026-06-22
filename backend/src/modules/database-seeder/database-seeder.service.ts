import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from '../../entities/audit-log.entity';
import { Client } from '../../entities/client.entity';
import { ClientTransportType } from '../../entities/client-transport-type.entity';
import { DeliverySchedule } from '../../entities/delivery-schedule.entity';
import { Item } from '../../entities/item.entity';
import { SalesOrder } from '../../entities/sales-order.entity';
import { SalesOrderItem } from '../../entities/sales-order-item.entity';
import { TransportType } from '../../entities/transport-type.entity';

@Injectable()
export class DatabaseSeederService implements OnApplicationBootstrap {
  private readonly logger = new Logger(DatabaseSeederService.name);

  constructor(
    @InjectRepository(Client)
    private readonly clientRepository: Repository<Client>,
    @InjectRepository(TransportType)
    private readonly transportTypeRepository: Repository<TransportType>,
    @InjectRepository(ClientTransportType)
    private readonly clientTransportTypeRepository: Repository<ClientTransportType>,
    @InjectRepository(Item)
    private readonly itemRepository: Repository<Item>,
    @InjectRepository(SalesOrder)
    private readonly salesOrderRepository: Repository<SalesOrder>,
    @InjectRepository(SalesOrderItem)
    private readonly salesOrderItemRepository: Repository<SalesOrderItem>,
    @InjectRepository(DeliverySchedule)
    private readonly deliveryScheduleRepository: Repository<DeliverySchedule>,
    @InjectRepository(AuditLog)
    private readonly auditLogRepository: Repository<AuditLog>,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.seed();
  }

  private async seed(): Promise<void> {
    try {
      const clients = await this.seedClients();
      const transportTypes = await this.seedTransportTypes();
      const items = await this.seedItems();

      await this.seedClientTransportTypes(clients, transportTypes);
      await this.seedSalesOrders(clients, transportTypes, items);

      this.logger.log('Seeds verificados com sucesso.');
    } catch (error) {
      this.logger.error('Erro ao executar seeds do banco de dados.', error as Error);
    }
  }

  private async seedClients(): Promise<Client[]> {
    const clientSeeds = [
      { name: 'Fazenda Sao Joao Ltda.', document: '12.345.678/0001-90', status: 'ATIVO' },
      { name: 'Agropecuaria Boa Vista', document: '98.765.432/0001-10', status: 'ATIVO' },
      { name: 'Cooperativa Verde Vale', document: '45.678.901/0001-22', status: 'ATIVO' },
      { name: 'Fazenda Santa Clara', document: '33.222.111/0001-44', status: 'ATIVO' },
    ];

    const clients: Client[] = [];

    for (const seed of clientSeeds) {
      let client = await this.clientRepository.findOne({ where: { document: seed.document } });

      if (!client) {
        client = await this.clientRepository.save(this.clientRepository.create(seed));
      }

      clients.push(client);
    }

    return clients;
  }

  private async seedTransportTypes(): Promise<TransportType[]> {
    const transportTypeSeeds = [
      { description: 'Carreta', status: 'ATIVO' },
      { description: 'Truck', status: 'ATIVO' },
      { description: 'Bitrem', status: 'ATIVO' },
      { description: 'Rodotrem', status: 'ATIVO' },
    ];

    const transportTypes: TransportType[] = [];

    for (const seed of transportTypeSeeds) {
      let transportType = await this.transportTypeRepository.findOne({
        where: { description: seed.description },
      });

      if (!transportType) {
        transportType = await this.transportTypeRepository.save(
          this.transportTypeRepository.create(seed),
        );
      }

      transportTypes.push(transportType);
    }

    return transportTypes;
  }

  private async seedItems(): Promise<Item[]> {
    const itemSeeds = [
      { sku: 'MIL-001', description: 'Milho Grao Premium', unit: 10, status: 'DISPONIVEL' },
      { sku: 'FAR-002', description: 'Farelo de Soja 46%', unit: 100, status: 'DISPONIVEL' },
      { sku: 'SAC-010', description: 'Sacos Big Bag', unit: 35, status: 'DISPONIVEL' },
      { sku: 'TRI-004', description: 'Trigo Tipo 1', unit: 20, status: 'DISPONIVEL' },
      { sku: 'SOR-006', description: 'Sorgo Granifero', unit: 0, status: 'INDISPONIVEL' },
    ];

    const items: Item[] = [];

    for (const seed of itemSeeds) {
      let item = await this.itemRepository.findOne({ where: { sku: seed.sku } });

      if (!item) {
        item = await this.itemRepository.save(this.itemRepository.create(seed));
      }

      items.push(item);
    }

    return items;
  }

  private async seedClientTransportTypes(
    clients: Client[],
    transportTypes: TransportType[],
  ): Promise<void> {
    const relationSeeds = [
      { clientName: 'Fazenda Sao Joao Ltda.', transportDescription: 'Carreta' },
      { clientName: 'Fazenda Sao Joao Ltda.', transportDescription: 'Truck' },
      { clientName: 'Fazenda Sao Joao Ltda.', transportDescription: 'Bitrem' },
      { clientName: 'Agropecuaria Boa Vista', transportDescription: 'Truck' },
      { clientName: 'Agropecuaria Boa Vista', transportDescription: 'Rodotrem' },
      { clientName: 'Cooperativa Verde Vale', transportDescription: 'Carreta' },
      { clientName: 'Cooperativa Verde Vale', transportDescription: 'Bitrem' },
      { clientName: 'Cooperativa Verde Vale', transportDescription: 'Rodotrem' },
      { clientName: 'Fazenda Santa Clara', transportDescription: 'Carreta' },
      { clientName: 'Fazenda Santa Clara', transportDescription: 'Truck' },
    ];

    for (const seed of relationSeeds) {
      const client = clients.find((item) => item.name === seed.clientName);
      const transportType = transportTypes.find(
        (item) => item.description === seed.transportDescription,
      );

      if (!client || !transportType) {
        continue;
      }

      const existing = await this.clientTransportTypeRepository.findOne({
        where: {
          clientId: client.id,
          transportTypeId: transportType.id,
        },
      });

      if (!existing) {
        await this.clientTransportTypeRepository.save(
          this.clientTransportTypeRepository.create({
            clientId: client.id,
            transportTypeId: transportType.id,
          }),
        );
      }
    }
  }

  private async seedSalesOrders(
    clients: Client[],
    transportTypes: TransportType[],
    items: Item[],
  ): Promise<void> {
    const existingSalesOrders = await this.salesOrderRepository.count();

    if (existingSalesOrders > 0) {
      return;
    }

    const salesOrderSeeds = [
      {
        client: clients[0],
        transportType: transportTypes[0],
        status: 'AGENDADA',
        observation: 'Entrega na portaria principal.',
        confirmed: true,
        deliveryDate: '2026-06-23',
        windowsStart: '08:00',
        windowEnd: '12:00',
        items: [
          { item: items[0], quantity: 50 },
          { item: items[1], quantity: 10 },
          { item: items[2], quantity: 100 },
        ],
      },
      {
        client: clients[1],
        transportType: transportTypes[1],
        status: 'PLANEJADA',
        observation: 'Cliente solicitou contato antes da coleta.',
        items: [
          { item: items[3], quantity: 80 },
          { item: items[2], quantity: 60 },
        ],
      },
      {
        client: clients[2],
        transportType: transportTypes[2],
        status: 'AGENDADA',
        observation: 'Priorizar carregamento no turno da manha.',
        confirmed: false,
        deliveryDate: '2026-06-24',
        windowsStart: '14:00',
        windowEnd: '18:00',
        items: [
          { item: items[4], quantity: 35 },
          { item: items[1], quantity: 25 },
        ],
      },
      {
        client: clients[3],
        transportType: transportTypes[0],
        status: 'EM_TRANSPORTE',
        observation: 'Motorista autorizado na portaria.',
        deliveryDate: '2026-06-24',
        windowsStart: '14:00',
        windowEnd: '18:00',
        confirmed: true,
        items: [{ item: items[0], quantity: 120 }],
      },
      {
        client: clients[2],
        transportType: transportTypes[3],
        status: 'ENTREGUE',
        deliveryDate: '2026-06-21',
        windowsStart: '14:00',
        windowEnd: '18:00',
        confirmed: true,
        observation: 'Entrega concluida sem divergencias.',
        items: [
          { item: items[3], quantity: 42 },
          { item: items[4], quantity: 18 },
        ],
      },
    ];

    for (const seed of salesOrderSeeds) {
      const salesOrder = await this.salesOrderRepository.save(
        this.salesOrderRepository.create({
          clientId: seed.client.id,
          transportTypeId: seed.transportType.id,
          status: seed.status,
          observation: seed.observation,
        }),
      );

      await this.salesOrderItemRepository.save(
        seed.items.map((salesOrderItem) =>
          this.salesOrderItemRepository.create({
            salesOrderId: salesOrder.id,
            itemId: salesOrderItem.item.id,
            quantity: salesOrderItem.quantity,
          }),
        ),
      );

      await this.auditLogRepository.save(
        this.auditLogRepository.create({
          entityName: 'SalesOrder',
          entityId: salesOrder.id,
          action: 'CRIADA',
          actorName: 'Seeder',
          oldValue: null,
          newValue: {
            id: salesOrder.id,
            clientId: salesOrder.clientId,
            transportTypeId: salesOrder.transportTypeId,
            status: salesOrder.status,
            observation: salesOrder.observation,
            items: seed.items.map((salesOrderItem) => ({
              itemId: salesOrderItem.item.id,
              quantity: salesOrderItem.quantity,
            })),
          },
        }),
      );

      if (seed.deliveryDate && seed.windowsStart && seed.windowEnd) {
        const deliverySchedule = await this.deliveryScheduleRepository.save(
          this.deliveryScheduleRepository.create({
            salesOrderId: salesOrder.id,
            deliveryDate: seed.deliveryDate,
            windowsStart: seed.windowsStart,
            windowEnd: seed.windowEnd,
            confirmed: seed.confirmed ?? false,
          }),
        );

        await this.auditLogRepository.save(
          this.auditLogRepository.create({
            entityName: 'SalesOrder',
            entityId: salesOrder.id,
            action: seed.confirmed ? 'CONFIRMADO' : 'PENDENTE',
            actorName: 'Seeder',
            oldValue: null,
            newValue: {
              id: deliverySchedule.id,
              salesOrderId: deliverySchedule.salesOrderId,
              deliveryDate: deliverySchedule.deliveryDate,
              windowsStart: deliverySchedule.windowsStart,
              windowEnd: deliverySchedule.windowEnd,
              confirmed: deliverySchedule.confirmed,
            },
          }),
        );
      }
    }
  }
}
