import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Length } from 'class-validator';

export class CreateTransportTypeDto {
  @ApiProperty({ example: 'Carreta' })
  @IsNotEmpty({ message: 'Description is required' })
  @IsString()
  @Length(1, 255)
  description: string;

  @ApiProperty({ example: 'ATIVO' })
  @IsNotEmpty({ message: 'Status is required' })
  @IsString()
  @Length(1, 20)
  status: string;
}
