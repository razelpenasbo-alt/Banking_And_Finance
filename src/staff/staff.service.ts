import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BankStaff } from '../entities/bank-staff.entity';
import { CreateStaffDto } from './dto/create-staff.dto';
import { UpdateStaffDto } from './dto/update-staff.dto';

@Injectable()
export class StaffService {
  constructor(
    @InjectRepository(BankStaff)
    private readonly staff: Repository<BankStaff>,
  ) {}

  findAll() {
    return this.staff.find({ order: { staffId: 'ASC' } });
  }

  async findOne(staffId: number) {
    const staff = await this.staff.findOne({ where: { staffId } });
    if (!staff) throw new NotFoundException('Staff member not found.');
    return staff;
  }

  async create(dto: CreateStaffDto) {
    if (await this.staff.findOne({ where: { email: dto.email } })) {
      throw new ConflictException('Staff email already exists.');
    }
    return this.staff.save(this.staff.create(dto));
  }

  async update(staffId: number, dto: UpdateStaffDto) {
    const staff = await this.findOne(staffId);
    if (dto.email && dto.email !== staff.email && await this.staff.findOne({ where: { email: dto.email } })) {
      throw new ConflictException('Staff email already exists.');
    }
    Object.assign(staff, dto);
    return this.staff.save(staff);
  }

  async remove(staffId: number) {
    await this.findOne(staffId);
    await this.staff.softDelete(staffId);
  }
}
