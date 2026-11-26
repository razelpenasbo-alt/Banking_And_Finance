import { IsEmail, IsOptional, IsString, Length } from 'class-validator';

export class UpdateCustomerDto {
  @IsOptional()
  @IsString()
  @Length(1, 50)
  firstName?: string;

  @IsOptional()
  @IsString()
  @Length(1, 50)
  lastName?: string;

  @IsOptional()
  @IsEmail()
  @Length(5, 120)
  email?: string;

  @IsOptional()
  @IsString()
  @Length(7, 20)
  phoneNumber?: string;

  @IsOptional()
  @IsString()
  @Length(2, 255)
  address?: string;
}
