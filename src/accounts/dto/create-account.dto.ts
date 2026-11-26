import { IsInt, IsIn, IsString, Length } from 'class-validator';

export class CreateAccountDto {
  @IsInt()
  customerId: number;

  @IsString()
  @Length(8, 30)
  accountNumber: string;

  @IsString()
  @IsIn(['Savings', 'Checking'])
  accountType: string;
}
