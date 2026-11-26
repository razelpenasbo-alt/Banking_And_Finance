import { Column, DeleteDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('bank_staff')
export class BankStaff {
  @PrimaryGeneratedColumn({ name: 'staff_id' })
  staffId: number;

  @Column({ name: 'first_name', length: 50 })
  firstName: string;

  @Column({ name: 'last_name', length: 50 })
  lastName: string;

  @Column({ length: 120, unique: true })
  email: string;

  @Column({ length: 40 })
  position: string;

  @Column({ name: 'hire_date', type: 'date' })
  hireDate: string;

  @DeleteDateColumn({ name: 'deleted_at', type: 'datetime', nullable: true })
  deletedAt: Date | null;
}
