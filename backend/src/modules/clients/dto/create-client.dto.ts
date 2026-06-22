import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Length, Matches } from 'class-validator';

export class CreateClientDto {
  @ApiProperty({ example: 'Fazenda Sao Joao Ltda.' })
  @IsNotEmpty({ message: 'Name is required' })
  @IsString()
  @Length(1, 255)
  name: string;

  @ApiProperty({ example: '12.345.678/0001-90' })
  @IsNotEmpty({ message: 'Document is required' })
  @IsString()
  @Length(1, 30)
  document: string;

  @ApiProperty({ example: 'ATIVO' })
  @IsNotEmpty({ message: 'Status is required' })
  @IsString()
  @Length(1, 20)
  status: string;
}
