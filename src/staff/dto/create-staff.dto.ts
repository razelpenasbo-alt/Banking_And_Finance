import { IsEmail, IsString, Length } from 'class-validator';

export class CreateStaffDto {
  @IsString()
  @Length(1, 50)
  firstName: string;

  @IsString()
  @Length(1, 50)
  lastName: string;

  @IsEmail()
  email: string;

  @IsString()
  @Length(2, 40)
  position: string;

  @IsString()
  @Length(10, 10)
  hireDate: string;
}
