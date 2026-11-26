import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { BankAccount } from './bank-account.entity';
import { TransactionType } from '../common/enums/transaction-type.enum';
import { TransactionStatus } from '../common/enums/transaction-status.enum';

@Entity('transactions')
export class Transaction {
  @PrimaryGeneratedColumn({ name: 'transaction_id' })
  transactionId: number;

  @Column({ name: 'account_id' })
  accountId: number;

  @Column({ name: 'related_account_id', type: 'int', nullable: true })
  relatedAccountId: number | null;

  @Column({ name: 'transaction_type', length: 20 })
  transactionType: TransactionType;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  amount: string;

  @Column({ name: 'transaction_date', type: 'datetime' })
  transactionDate: Date;

  @Column({ length: 255, type: 'varchar', nullable: true })
  description: string | null;

  @Column({ name: 'transaction_status', length: 20 })
  transactionStatus: TransactionStatus;

  @ManyToOne(() => BankAccount, (account) => account.transactions, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'account_id' })
  account: BankAccount;
}
