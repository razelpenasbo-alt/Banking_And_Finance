import {
  Column,
  DeleteDateColumn,
  Entity,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { BankAccount } from './bank-account.entity';
import { UserAccount } from './user-account.entity';
import { Notification } from './notification.entity';

@Entity('customers')
export class Customer {
  @PrimaryGeneratedColumn({ name: 'customer_id' })
  customerId: number;

  @Column({ name: 'first_name', length: 50 })
  firstName: string;

  @Column({ name: 'last_name', length: 50 })
  lastName: string;

  @Column({ length: 120, unique: true })
  email: string;

  @Column({ name: 'phone_number', length: 20 })
  phoneNumber: string;

  @Column({ length: 255 })
  address: string;

  @Column({ name: 'date_registered', type: 'date' })
  dateRegistered: string;

  @DeleteDateColumn({ name: 'deleted_at', type: 'datetime', nullable: true })
  deletedAt: Date | null;

  @OneToMany(() => BankAccount, (account) => account.customer)
  accounts: BankAccount[];

  @OneToMany(() => Notification, (notification) => notification.customer)
  notifications: Notification[];

  @OneToOne(() => UserAccount, (userAccount) => userAccount.customer)
  userAccount: UserAccount;
}
