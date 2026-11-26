import { IsEmail, IsOptional, IsString, Length } from 'class-validator';

export class UpdateStaffDto {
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
  email?: string;

  @IsOptional()
  @IsString()
  @Length(2, 40)
  position?: string;

  @IsOptional()
  @IsString()
  @Length(10, 10)
  hireDate?: string;
}
