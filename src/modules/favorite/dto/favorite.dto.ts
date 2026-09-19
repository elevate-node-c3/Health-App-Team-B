import { IsNotEmpty, IsUUID } from 'class-validator';

export class FavoriteDto {


  @IsNotEmpty({ message: 'Doctor ID should not be empty' })
  @IsUUID('4', { message: 'Doctor ID must be a valid UUID' })
  doctorId: string;
}