import { IsString, IsNotEmpty, IsNumber, IsDateString, IsUUID, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class IdDto {
  @IsNotEmpty()
  @IsUUID()
  id: string;
}

export class HoldDto {
  @ValidateNested()
  @Type(() => IdDto)
  @IsNotEmpty()
  user: IdDto;

  @ValidateNested()
  @Type(() => IdDto)
  @IsNotEmpty()
  doctor: IdDto;

  @ValidateNested()
  @Type(() => IdDto)
  @IsNotEmpty()
  doctorClinic: IdDto;

  @IsNotEmpty()
  @IsDateString()
  appointmentDate: string;

  @IsString()
  @IsNotEmpty()
  startTime: string;

  @IsString()
  @IsNotEmpty()
  endTime: string;

  @IsDateString()
  @IsNotEmpty()
  startsAt: string;

  @IsDateString()
  @IsNotEmpty()
  endsAt: string;

  @IsNumber()
  @IsNotEmpty()
  paidAmount: string; 
  
  @IsString()
  @IsNotEmpty()
  paymentId: string;
}