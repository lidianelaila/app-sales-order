import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsArray, IsOptional, IsString, Length, ValidateNested } from 'class-validator';
import { CreateSalesOrderItemDto } from './create-sales-order-item.dto';

export class UpdateSalesOrderDto {
  @ApiPropertyOptional({ example: '1' })
  @IsOptional()
  @Transform(({ value }) => String(value))
  @IsString()
  clientId?: string;

  @ApiPropertyOptional({ example: '2' })
  @IsOptional()
  @Transform(({ value }) => String(value))
  @IsString()
  transportTypeId?: string;

  @ApiPropertyOptional({ example: 'CRIADA', enum: ['CRIADA', 'PLANEJADA', 'AGENDADA', 'EM_TRANSPORTE', 'ENTREGUE'] })
  @IsOptional()
  @IsString()
  @Length(1, 20)
  status?: string;

  @ApiPropertyOptional({ example: 'Entrega na portaria principal.' })
  @IsOptional()
  @IsString()
  observation?: string;

  @ApiPropertyOptional({ type: [CreateSalesOrderItemDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateSalesOrderItemDto)
  items?: CreateSalesOrderItemDto[];
}
