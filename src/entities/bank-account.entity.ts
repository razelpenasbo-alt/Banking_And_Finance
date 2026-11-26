import {
  Column,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Customer } from './customer.entity';
import { Transaction } from './transaction.entity';
import { AccountStatus } from '../common/enums/account-status.enum';

@Entity('bank_accounts')
export class BankAccount {
  @PrimaryGeneratedColumn({ name: 'account_id' })
  accountId: number;

  @Column({ name: 'customer_id' })
  customerId: number;

  @Column({ name: 'account_number', length: 30, unique: true })
  accountNumber: string;

  @Column({ name: 'account_type', length: 20 })
  accountType: string;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  balance: string;

  @Column({ name: 'account_status', length: 20, default: AccountStatus.ACTIVE })
  accountStatus: AccountStatus;

  @Column({ name: 'date_opened', type: 'date' })
  dateOpened: string;

  @DeleteDateColumn({ name: 'deleted_at', type: 'datetime', nullable: true })
  deletedAt: Date | null;

  @ManyToOne(() => Customer, (customer) => customer.accounts, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'customer_id' })
  customer: Customer;

  @OneToMany(() => Transaction, (transaction) => transaction.account)
  transactions: Transaction[];
}
