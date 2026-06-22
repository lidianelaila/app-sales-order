import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClientTransportType } from '../../entities/client-transport-type.entity';
import { TransportType } from '../../entities/transport-type.entity';
import { CreateTransportTypeDto } from './dto/create-transport-type.dto';
import { UpdateTransportTypeDto } from './dto/update-transport-type.dto';

@Injectable()
export class TransportTypesService {
  constructor(
    @InjectRepository(TransportType)
    private readonly transportTypeRepository: Repository<TransportType>,
    @InjectRepository(ClientTransportType)
    private readonly clientTransportTypeRepository: Repository<ClientTransportType>,
  ) {}

  async create(createTransportTypeDto: CreateTransportTypeDto): Promise<TransportType> {
    const existingTransportType = await this.transportTypeRepository.findOne({
      where: { description: createTransportTypeDto.description }, 
    });

    if (existingTransportType) {
      throw new ConflictException('Transport type with this description already exists');
    }

    const transportType = this.transportTypeRepository.create(createTransportTypeDto);
    return await this.transportTypeRepository.save(transportType);
  }

  async findAll(): Promise<TransportType[]> {
    return await this.transportTypeRepository.find({
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async findByClient(clientId: string): Promise<TransportType[]> {
    const clientTransportTypes = await this.clientTransportTypeRepository.find({
      where: { clientId },
      relations: ['transportType'],
      order: {
        transportTypeId: 'ASC',
      },
    });

    return clientTransportTypes
      .map((clientTransportType) => clientTransportType.transportType)
      .filter(Boolean);
  }

  async findOne(id: string): Promise<TransportType> {
    const transportType = await this.transportTypeRepository.findOne({
      where: { id },
    });

    if (!transportType) {
      throw new NotFoundException(`Transport type with ID ${id} not found`);
    }

    return transportType;
  }

  async update(
    id: string,
    updateTransportTypeDto: UpdateTransportTypeDto,
  ): Promise<TransportType> {
    const transportType = await this.findOne(id);

    Object.assign(transportType, updateTransportTypeDto);
    transportType.updatedAt = new Date();

    return await this.transportTypeRepository.save(transportType);
  }
}
