import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateSalesOrderItemDto {
  @ApiProperty({ example: '1' })
  @IsNotEmpty({ message: 'Item ID is required' })
  @Type(() => String)
  itemId: string;

  @ApiProperty({ example: 50 })
  @IsNotEmpty({ message: 'Quantity is required' })
  @Type(() => Number)
  @IsNumber({}, { message: 'Quantity must be a number' })
  @Min(0.01, { message: 'Quantity must be greater than zero' })
  quantity: number;
}
