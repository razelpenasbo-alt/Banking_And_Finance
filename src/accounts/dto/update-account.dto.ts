import { IsIn, IsOptional, IsString } from 'class-validator';

export class UpdateAccountDto {
  @IsOptional()
  @IsString()
  @IsIn(['Savings', 'Checking'])
  accountType?: string;

  @IsOptional()
  @IsString()
  @IsIn(['Active', 'Suspended', 'Closed'])
  accountStatus?: string;
}
