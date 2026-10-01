import { IsString, IsNotEmpty, IsBoolean, IsOptional, Length, Matches, IsInt, Min, Max } from 'class-validator';

export class cardDto {


  @IsString()
  @IsNotEmpty({ message: 'Last 4 digits are required' })
  @Length(4, 4, { message: 'Last 4 must be exactly 4 digits' })
  last4: string;

  @IsString()
  @IsNotEmpty({ message: 'Card brand is required' })
  brand: string; 
  @IsString()
  @IsNotEmpty({ message: 'Cardholder name is required' })
  holderName: string;

  @IsInt({ message: 'Expiry month must be an integer' })
  @Min(1, { message: 'Expiry month cannot be less than 1' })
  @Max(12, { message: 'Expiry month cannot be greater than 12' })
  expiryMonth: number;

  @IsInt({ message: 'Expiry year must be an integer' })
  @Min(25, { message: 'Expiry year must be valid' }) 
  expiryYear: number;

  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;
}