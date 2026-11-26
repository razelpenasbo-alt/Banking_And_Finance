import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Customer } from './customer.entity';

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn({ name: 'notification_id' })
  notificationId: number;

  @Column({ name: 'customer_id' })
  customerId: number;

  @Column({ name: 'transaction_id', type: 'int', nullable: true })
  transactionId: number | null;

  @Column({ length: 255 })
  message: string;

  @Column({ name: 'notification_type', length: 40 })
  notificationType: string;

  @Column({ name: 'date_sent', type: 'datetime' })
  dateSent: Date;

  @Column({ name: 'is_read', default: false })
  isRead: boolean;

  @ManyToOne(() => Customer, (customer) => customer.notifications, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'customer_id' })
  customer: Customer;
}
