import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsDateString, IsNotEmpty, IsOptional, IsString, Matches } from 'class-validator';

export class CreateDeliveryScheduleDto {
  @ApiProperty({ example: '1' })
  @IsNotEmpty({ message: 'Sales order ID is required' })
  @IsString()
  salesOrderId: string;

  @ApiProperty({ example: '2026-06-23' })
  @IsNotEmpty({ message: 'Delivery date is required' })
  @IsDateString({}, { message: 'Delivery date must be a valid date' })
  deliveryDate: string;

  @ApiProperty({ example: '08:00' })
  @IsNotEmpty({ message: 'Window start is required' })
  @Matches(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, {
    message: 'Window start must be a valid time in HH:mm or HH:mm:ss format',
  })
  windowsStart: string;

  @ApiProperty({ example: '12:00' })
  @IsNotEmpty({ message: 'Window end is required' })
  @Matches(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, {
    message: 'Window end must be a valid time in HH:mm or HH:mm:ss format',
  })
  windowEnd: string;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  confirmed?: boolean;
}
