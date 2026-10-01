import { IsString, IsNotEmpty, IsInt, Min, Max } from 'class-validator';


export class UpdateCardDto {
  @IsString()
  @IsNotEmpty()
  holderName: string;

  @IsInt()
  @Min(1)
  @Max(12)
  expiryMonth: number;

  @IsInt()
  @Min(25)
  expiryYear: number;
}