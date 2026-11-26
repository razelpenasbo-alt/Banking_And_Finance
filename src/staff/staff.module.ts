import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BankStaff } from '../entities/bank-staff.entity';
import { StaffController } from './staff.controller';
import { StaffService } from './staff.service';

@Module({
  imports: [TypeOrmModule.forFeature([BankStaff])],
  controllers: [StaffController],
  providers: [StaffService],
})
export class StaffModule {}
