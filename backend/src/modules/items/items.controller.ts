import { Controller, Post, Get, Body, Param, HttpCode, HttpStatus, Patch } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ItemsService } from './items.service';
import { CreateItemDto } from './dto/create-item.dto';
import { Item } from '../../entities/item.entity';
import { UpdateItemDto } from './dto/update-item.dto';

@Controller('items')
@ApiTags('items')
export class ItemsController {
  constructor(private readonly itemsService: ItemsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Criar item' })
  @ApiResponse({ status: 201, description: 'Item criado.' })
  async create(@Body() createItemDto: CreateItemDto): Promise<Item> {
    return await this.itemsService.create(createItemDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar itens' })
  @ApiResponse({ status: 200, description: 'Lista de itens.' })
  async findAll(): Promise<Item[]> {
    return await this.itemsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar item por ID' })
  @ApiParam({ name: 'id', example: '1' })
  @ApiResponse({ status: 200, description: 'Item encontrado.' })
  @ApiResponse({ status: 404, description: 'Item nao encontrado.' })
  async findOne(@Param('id') id: string): Promise<Item> {
    return await this.itemsService.findOne(id);
  }

    @Patch(':id')
    @ApiOperation({ summary: 'Atualizar item' })
    @ApiParam({ name: 'id', example: '1' })
    @ApiResponse({ status: 200, description: 'Item atualizado.' })
    async update(
      @Param('id') id: string,
      @Body() updateItemDto: UpdateItemDto,
    ): Promise<Item> {
      return await this.itemsService.update(id, updateItemDto);
    }
}
