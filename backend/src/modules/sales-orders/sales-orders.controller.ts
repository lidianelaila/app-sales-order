import { Body, Controller, Get, Headers, Param, Patch, Post, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { AuditLog } from '../../entities/audit-log.entity';
import { SalesOrdersService } from './sales-orders.service';
import { CreateSalesOrderDto } from './dto/create-sales-order.dto';
import { SalesOrder } from '../../entities/sales-order.entity';
import { UpdateSalesOrderStatusDto } from './dto/update-sales-order-status.dto';
import { UpdateSalesOrderDto } from './dto/update-sales-order.dto';

@Controller('sales-orders')
@ApiTags('sales-orders')
export class SalesOrdersController {
  constructor(private readonly salesOrdersService: SalesOrdersService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiSecurity('x-actor')
  @ApiOperation({ summary: 'Criar ordem de venda' })
  @ApiResponse({ status: 201, description: 'Ordem de venda criada.' })
  async create(
    @Body() createSalesOrderDto: CreateSalesOrderDto,
    @Headers('x-actor') actorName?: string,
  ): Promise<SalesOrder> {
    return await this.salesOrdersService.create(createSalesOrderDto, actorName);
  }

  @Get()
  @ApiOperation({ summary: 'Listar ordens de venda' })
  @ApiResponse({ status: 200, description: 'Lista de ordens de venda.' })
  async findAll(): Promise<SalesOrder[]> {
    return await this.salesOrdersService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar ordem de venda por ID' })
  @ApiParam({ name: 'id', example: '1' })
  @ApiResponse({ status: 200, description: 'Ordem de venda encontrada.' })
  @ApiResponse({ status: 404, description: 'Ordem de venda nao encontrada.' })
  async findOne(@Param('id') id: string): Promise<SalesOrder> {
    return await this.salesOrdersService.findOne(id);
  }

  @Get(':id/audit-logs')
  @ApiOperation({ summary: 'Listar auditoria da ordem de venda' })
  @ApiParam({ name: 'id', example: '1' })
  @ApiResponse({ status: 200, description: 'Historico de auditoria da ordem de venda.' })
  async findAuditLogs(@Param('id') id: string): Promise<AuditLog[]> {
    return await this.salesOrdersService.findAuditLogs(id);
  }

  @Patch(':id')
  @ApiSecurity('x-actor')
  @ApiOperation({ summary: 'Atualizar dados da ordem de venda' })
  @ApiParam({ name: 'id', example: '1' })
  @ApiResponse({ status: 200, description: 'Ordem de venda atualizada.' })
  async update(
    @Param('id') id: string,
    @Body() updateSalesOrderDto: UpdateSalesOrderDto,
    @Headers('x-actor') actorName?: string,
  ): Promise<SalesOrder> {
    return await this.salesOrdersService.update(id, updateSalesOrderDto, actorName);
  }

  @Patch(':id/status')
  @ApiSecurity('x-actor')
  @ApiOperation({ summary: 'Atualizar status da ordem de venda' })
  @ApiParam({ name: 'id', example: '1' })
  @ApiResponse({ status: 200, description: 'Status atualizado.' })
  @ApiResponse({ status: 400, description: 'Transicao de status invalida.' })
  async updateStatus(
    @Param('id') id: string,
    @Body() updateSalesOrderStatusDto: UpdateSalesOrderStatusDto,
    @Headers('x-actor') actorName?: string,
  ): Promise<SalesOrder> {
    return await this.salesOrdersService.updateStatus(id, updateSalesOrderStatusDto.status, actorName);
  }
}
