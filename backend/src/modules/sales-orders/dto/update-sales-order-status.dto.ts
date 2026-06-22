import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsString } from 'class-validator';

export class UpdateSalesOrderStatusDto {
  @ApiProperty({ example: 'PLANEJADA', enum: ['CRIADA', 'PLANEJADA', 'AGENDADA', 'EM_TRANSPORTE', 'ENTREGUE'] })
  @IsNotEmpty({ message: 'Status is required' })
  @IsString()
  @IsIn(['CRIADA', 'PLANEJADA', 'AGENDADA', 'EM_TRANSPORTE', 'ENTREGUE'])
  status: string;
}
