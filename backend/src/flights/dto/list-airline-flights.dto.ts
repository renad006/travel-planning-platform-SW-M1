import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { FlightStatus } from '../schemas/flight.schema';
import { PaginationDto } from './pagination.dto';

/** Airline dashboard: list all flights of one airline (FLT-30 status shown), 10 per page (GEN-05). */
export class ListAirlineFlightsDto extends PaginationDto {
  @ApiPropertyOptional({ enum: FlightStatus, description: 'Optional filter: Scheduled, Cancelled or Departed' })
  @IsOptional()
  @IsEnum(FlightStatus)
  status?: FlightStatus;
}