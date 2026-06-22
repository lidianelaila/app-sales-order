import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsDateString, IsOptional, Matches } from 'class-validator';

export class UpdateDeliveryScheduleDto {
  @ApiPropertyOptional({ example: '2026-06-23' })
  @IsOptional()
  @IsDateString({}, { message: 'Delivery date must be a valid date' })
  deliveryDate?: string;

  @ApiPropertyOptional({ example: '08:00' })
  @IsOptional()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, {
    message: 'Window start must be a valid time in HH:mm or HH:mm:ss format',
  })
  windowsStart?: string;

  @ApiPropertyOptional({ example: '12:00' })
  @IsOptional()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, {
    message: 'Window end must be a valid time in HH:mm or HH:mm:ss format',
  })
  windowEnd?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  confirmed?: boolean;
}
