import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, Length } from 'class-validator';

export class UpdateClientDto {
  @ApiPropertyOptional({ example: 'Fazenda Sao Joao Ltda.' })
  @IsOptional()
  @IsString()
  @Length(1, 255)
  name?: string;

  @ApiPropertyOptional({ example: '12.345.678/0001-90' })
  @IsOptional()
  @IsString()
  @Length(1, 30)
  document?: string;

  @ApiPropertyOptional({ example: 'ATIVO' })
  @IsOptional()
  @IsString()
  @Length(1, 20)
  status?: string;
}
