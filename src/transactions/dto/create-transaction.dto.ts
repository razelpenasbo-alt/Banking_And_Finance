import { Type } from 'class-transformer';
import { IsIn, IsInt, IsNumber, IsOptional, IsString, Length, Min } from 'class-validator';

export class CreateTransactionDto {
  @Type(() => Number)
  @IsInt()
  accountId: number;

  @Type(() => Number)
  @IsOptional()
  @IsInt()
  relatedAccountId?: number;

  @IsString()
  @IsIn(['Deposit', 'Withdrawal', 'Transfer'])
  transactionType: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  amount: number;

  @IsOptional()
  @IsString()
  @Length(0, 255)
  description?: string;
}
