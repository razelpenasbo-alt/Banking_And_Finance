import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Role } from '../common/enums/role.enum';
import { AccountStatus } from '../common/enums/account-status.enum';
import { Customer } from './customer.entity';

@Entity('user_accounts')
export class UserAccount {
  @PrimaryGeneratedColumn({ name: 'user_account_id' })
  userAccountId: number;

  @Column({ name: 'customer_id', type: 'int', nullable: true, unique: true })
  customerId: number | null;

  @Column({ name: 'staff_id', type: 'int', nullable: true, unique: true })
  staffId: number | null;

  @Column({ length: 50, unique: true })
  username: string;

  @Column({ name: 'password_hash', length: 255, select: false })
  passwordHash: string;

  @Column({ length: 20 })
  role: Role;

  @Column({ name: 'account_status', length: 20, default: AccountStatus.ACTIVE })
  accountStatus: AccountStatus;

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;

  @OneToOne(() => Customer, (customer) => customer.userAccount)
  @JoinColumn({ name: 'customer_id' })
  customer: Customer;
}
