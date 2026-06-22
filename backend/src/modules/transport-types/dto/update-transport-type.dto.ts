import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, Length } from 'class-validator';

export class UpdateTransportTypeDto {
  @ApiPropertyOptional({ example: 'Carreta' })
  @IsOptional()
  @IsString()
  @Length(1, 255)
  description?: string;

  @ApiPropertyOptional({ example: 'ATIVO' })
  @IsOptional()
  @IsString()
  @Length(1, 20)
  status?: string;
}
