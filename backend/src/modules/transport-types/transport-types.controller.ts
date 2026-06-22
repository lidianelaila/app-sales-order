import { Controller, Post, Get, Patch, Body, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { TransportTypesService } from './transport-types.service';
import { CreateTransportTypeDto } from './dto/create-transport-type.dto';
import { UpdateTransportTypeDto } from './dto/update-transport-type.dto';
import { TransportType } from '../../entities/transport-type.entity';

@Controller('transport-types')
@ApiTags('transport-types')
export class TransportTypesController {
  constructor(private readonly transportTypesService: TransportTypesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Criar tipo de transporte' })
  @ApiResponse({ status: 201, description: 'Tipo de transporte criado.' })
  async create(@Body() createTransportTypeDto: CreateTransportTypeDto): Promise<TransportType> {
    return await this.transportTypesService.create(createTransportTypeDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar tipos de transporte' })
  @ApiResponse({ status: 200, description: 'Lista de tipos de transporte.' })
  async findAll(): Promise<TransportType[]> {
    return await this.transportTypesService.findAll();
  }

  @Get('client/:clientId')
  @ApiOperation({ summary: 'Listar tipos de transporte por cliente' })
  @ApiParam({ name: 'clientId', example: '1' })
  @ApiResponse({ status: 200, description: 'Lista de tipos de transporte vinculados ao cliente.' })
  async findByClient(@Param('clientId') clientId: string): Promise<TransportType[]> {
    return await this.transportTypesService.findByClient(clientId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar tipo de transporte por ID' })
  @ApiParam({ name: 'id', example: '1' })
  @ApiResponse({ status: 200, description: 'Tipo de transporte encontrado.' })
  @ApiResponse({ status: 404, description: 'Tipo de transporte nao encontrado.' })
  async findOne(@Param('id') id: string): Promise<TransportType> {
    return await this.transportTypesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualizar tipo de transporte' })
  @ApiParam({ name: 'id', example: '1' })
  @ApiResponse({ status: 200, description: 'Tipo de transporte atualizado.' })
  async update(
    @Param('id') id: string,
    @Body() updateTransportTypeDto: UpdateTransportTypeDto,
  ): Promise<TransportType> {
    return await this.transportTypesService.update(id, updateTransportTypeDto);
  }
}
