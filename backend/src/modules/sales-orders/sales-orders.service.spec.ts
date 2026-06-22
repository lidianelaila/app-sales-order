import { SalesOrdersService } from './sales-orders.service';

const createRepositoryMock = () => ({
  findOne: jest.fn(),
  find: jest.fn(),
  create: jest.fn((entity) => entity),
  save: jest.fn((entity) => Promise.resolve(entity)),
});

describe('SalesOrdersService', () => {
  let service: SalesOrdersService;
  let salesOrderRepository: ReturnType<typeof createRepositoryMock>;
  let salesOrderItemRepository: ReturnType<typeof createRepositoryMock>;
  let clientRepository: ReturnType<typeof createRepositoryMock>;
  let transportTypeRepository: ReturnType<typeof createRepositoryMock>;
  let clientTransportTypeRepository: ReturnType<typeof createRepositoryMock>;
  let itemRepository: ReturnType<typeof createRepositoryMock>;
  let auditLogsService: { create: jest.Mock; findBySalesOrder: jest.Mock };

  beforeEach(() => {
    salesOrderRepository = createRepositoryMock();
    salesOrderItemRepository = createRepositoryMock();
    clientRepository = createRepositoryMock();
    transportTypeRepository = createRepositoryMock();
    clientTransportTypeRepository = createRepositoryMock();
    itemRepository = createRepositoryMock();
    auditLogsService = {
      create: jest.fn(),
      findBySalesOrder: jest.fn(),
    };

    service = new SalesOrdersService(
      salesOrderRepository as any,
      salesOrderItemRepository as any,
      clientRepository as any,
      transportTypeRepository as any,
      clientTransportTypeRepository as any,
      itemRepository as any,
      auditLogsService as any,
    );
  });

  it('deve criar uma ordem de venda com itens e registrar auditoria de criacao', async () => {
    const createDto = {
      clientId: '1',
      transportTypeId: '2',
      status: 'CRIADA',
      observation: 'Entrega na portaria principal.',
      items: [
        { itemId: '10', quantity: 50 },
        { itemId: '11', quantity: 20 },
      ],
    };
    const savedOrder = { id: '100', clientId: '1', transportTypeId: '2', status: 'CRIADA' };
    const createdOrder = { ...savedOrder, items: [], deliverySchedules: [] };

    clientRepository.findOne.mockResolvedValue({ id: '1' });
    transportTypeRepository.findOne.mockResolvedValue({ id: '2' });
    itemRepository.find.mockResolvedValue([{ id: '10' }, { id: '11' }]);
    salesOrderRepository.save.mockResolvedValue(savedOrder);
    salesOrderRepository.findOne.mockResolvedValue(createdOrder);

    const result = await service.create(createDto, 'Ana Beatriz');

    expect(result).toBe(createdOrder);
    expect(salesOrderRepository.create).toHaveBeenCalledWith({
      clientId: '1',
      transportTypeId: '2',
      status: 'CRIADA',
      observation: 'Entrega na portaria principal.',
    });
    expect(salesOrderItemRepository.save).toHaveBeenCalledWith([
      { salesOrderId: '100', itemId: '10', quantity: 50 },
      { salesOrderId: '100', itemId: '11', quantity: 20 },
    ]);
    expect(auditLogsService.create).toHaveBeenCalledWith({
      entityName: 'SalesOrder',
      entityId: '100',
      action: 'SALES_ORDER_CREATED',
      actorName: 'Ana Beatriz',
      oldValue: null,
      newValue: {
        id: '100',
        clientId: '1',
        transportTypeId: '2',
        status: 'CRIADA',
        observation: 'Entrega na portaria principal.',
        items: createDto.items,
      },
    });
  });

  it('deve atualizar o status em uma transicao valida e registrar auditoria', async () => {
    const salesOrder = {
      id: '100',
      clientId: '1',
      transportTypeId: '2',
      status: 'CRIADA',
    };
    const updatedSalesOrder = {
      ...salesOrder,
      status: 'PLANEJADA',
    };

    salesOrderRepository.findOne
      .mockResolvedValueOnce(salesOrder)
      .mockResolvedValueOnce(updatedSalesOrder);
    salesOrderRepository.save.mockImplementation((entity) => Promise.resolve(entity));

    const result = await service.updateStatus('100', 'PLANEJADA', 'Ana Beatriz');

    expect(result).toBe(updatedSalesOrder);
    expect(salesOrderRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({
        id: '100',
        status: 'PLANEJADA',
      }),
    );
    expect(auditLogsService.create).toHaveBeenCalledWith({
      entityName: 'SalesOrder',
      entityId: '100',
      action: 'STATUS_CHANGED',
      actorName: 'Ana Beatriz',
      oldValue: { status: 'CRIADA' },
      newValue: { status: 'PLANEJADA' },
    });
  });
});
