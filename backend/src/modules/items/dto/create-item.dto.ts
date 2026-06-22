import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString, Length } from 'class-validator';

export class CreateItemDto {
  @ApiProperty({ example: 'MIL-001' })
  @IsNotEmpty({ message: 'SKU is required' })
  @IsString()
  @Length(1, 100)
  sku: string;

  @ApiProperty({ example: 'Milho Grao Premium' })
  @IsNotEmpty({ message: 'Description is required' })
  @IsString()
  @Length(1, 255)
  description: string;

  @ApiProperty({ example: 10 })
  @IsNotEmpty({ message: 'Unit is required' })
  @IsNumber()
  unit: number;

  @ApiProperty({ example: 'ATIVO' })
  @IsNotEmpty({ message: 'Status is required' })
  @IsString()
  @Length(1, 20)
  status: string;
}
