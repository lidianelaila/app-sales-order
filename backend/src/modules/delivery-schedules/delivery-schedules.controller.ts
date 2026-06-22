import { Body, Controller, Delete, Get, Headers, HttpCode, HttpStatus, Param, Patch, Post } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { DeliverySchedule } from '../../entities/delivery-schedule.entity';
import { DeliverySchedulesService } from './delivery-schedules.service';
import { CreateDeliveryScheduleDto } from './dto/create-delivery-schedule.dto';
import { UpdateDeliveryScheduleDto } from './dto/update-delivery-schedule.dto';

@Controller('delivery-schedules')
@ApiTags('delivery-schedules')
export class DeliverySchedulesController {
  constructor(private readonly deliverySchedulesService: DeliverySchedulesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiSecurity('x-actor')
  @ApiOperation({ summary: 'Criar agendamento de entrega' })
  @ApiResponse({ status: 201, description: 'Agendamento criado.' })
  async create(
    @Body() createDeliveryScheduleDto: CreateDeliveryScheduleDto,
    @Headers('x-actor') actorName?: string,
  ): Promise<DeliverySchedule> {
    return await this.deliverySchedulesService.create(createDeliveryScheduleDto, actorName);
  }

  @Get()
  @ApiOperation({ summary: 'Listar agendamentos de entrega' })
  @ApiResponse({ status: 200, description: 'Lista de agendamentos.' })
  async findAll(): Promise<DeliverySchedule[]> {
    return await this.deliverySchedulesService.findAll();
  }

  @Get('sales-order/:salesOrderId')
  @ApiOperation({ summary: 'Listar agendamentos por ordem de venda' })
  @ApiParam({ name: 'salesOrderId', example: '1' })
  @ApiResponse({ status: 200, description: 'Agendamentos da ordem de venda.' })
  async findBySalesOrder(
    @Param('salesOrderId') salesOrderId: string,
  ): Promise<DeliverySchedule[]> {
    return await this.deliverySchedulesService.findBySalesOrder(salesOrderId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar agendamento por ID' })
  @ApiParam({ name: 'id', example: '1' })
  @ApiResponse({ status: 200, description: 'Agendamento encontrado.' })
  @ApiResponse({ status: 404, description: 'Agendamento nao encontrado.' })
  async findOne(@Param('id') id: string): Promise<DeliverySchedule> {
    return await this.deliverySchedulesService.findOne(id);
  }

  @Patch(':id')
  @ApiSecurity('x-actor')
  @ApiOperation({ summary: 'Atualizar ou reagendar entrega' })
  @ApiParam({ name: 'id', example: '1' })
  @ApiResponse({ status: 200, description: 'Agendamento atualizado.' })
  async update(
    @Param('id') id: string,
    @Body() updateDeliveryScheduleDto: UpdateDeliveryScheduleDto,
    @Headers('x-actor') actorName?: string,
  ): Promise<DeliverySchedule> {
    return await this.deliverySchedulesService.update(id, updateDeliveryScheduleDto, actorName);
  }

  @Patch(':id/confirm')
  @ApiSecurity('x-actor')
  @ApiOperation({ summary: 'Confirmar agendamento pendente' })
  @ApiParam({ name: 'id', example: '1' })
  @ApiResponse({ status: 200, description: 'Agendamento confirmado.' })
  async confirm(
    @Param('id') id: string,
    @Headers('x-actor') actorName?: string,
  ): Promise<DeliverySchedule> {
    return await this.deliverySchedulesService.confirm(id, actorName);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiSecurity('x-actor')
  @ApiOperation({ summary: 'Cancelar agendamento' })
  @ApiParam({ name: 'id', example: '1' })
  @ApiResponse({ status: 204, description: 'Agendamento cancelado.' })
  async remove(
    @Param('id') id: string,
    @Headers('x-actor') actorName?: string,
  ): Promise<void> {
    return await this.deliverySchedulesService.remove(id, actorName);
  }
}
