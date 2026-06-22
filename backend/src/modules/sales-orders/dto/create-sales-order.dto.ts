import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsNotEmpty, IsOptional, IsString, Length, ValidateNested } from 'class-validator';
import { CreateSalesOrderItemDto } from './create-sales-order-item.dto';

export class CreateSalesOrderDto {

  @ApiProperty({ example: '1' })
  @IsNotEmpty({ message: 'Client ID is required' })
  @IsString()
  clientId: string;

  @ApiProperty({ example: '1' })
  @IsNotEmpty({ message: 'Transport type ID is required' })
  @IsString()
  transportTypeId: string;

  @ApiProperty({ example: 'CRIADA', enum: ['CRIADA', 'PLANEJADA', 'AGENDADA', 'EM_TRANSPORTE', 'ENTREGUE'] })
  @IsNotEmpty({ message: 'Status is required' })
  @IsString()
  @Length(1, 20)
  status: string;

  @ApiPropertyOptional({ example: 'Entrega na portaria principal.' })
  @IsOptional()
  @IsString()
  observation?: string;

  @ApiProperty({ type: [CreateSalesOrderItemDto] })
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one item is required' })
  @ValidateNested({ each: true })
  @Type(() => CreateSalesOrderItemDto)
  items: CreateSalesOrderItemDto[];
}
