import { BankAccount } from '../entities/bank-account.entity';
import { BankStaff } from '../entities/bank-staff.entity';
import { Customer } from '../entities/customer.entity';
import { Notification } from '../entities/notification.entity';
import { Transaction } from '../entities/transaction.entity';
import { UserAccount } from '../entities/user-account.entity';

export const databaseEntities = [
  Customer,
  BankAccount,
  BankStaff,
  UserAccount,
  Transaction,
  Notification,
];
