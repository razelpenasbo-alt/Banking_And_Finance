import { IsEmail, IsString, Length } from 'class-validator';

export class CreateCustomerDto {
  @IsString()
  @Length(1, 50)
  firstName: string;

  @IsString()
  @Length(1, 50)
  lastName: string;

  @IsEmail()
  @Length(5, 120)
  email: string;

  @IsString()
  @Length(7, 20)
  phoneNumber: string;

  @IsString()
  @Length(2, 255)
  address: string;
}
