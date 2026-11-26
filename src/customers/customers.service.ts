import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from '../entities/customer.entity';
import { Role } from '../common/enums/role.enum';
import { AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';

@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(Customer)
    private readonly customers: Repository<Customer>,
  ) {}

  async findAll(page = 1, pageSize = 20) {
    const [items, totalItems] = await this.customers.findAndCount({
      order: { customerId: 'ASC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });
    return { items, page, pageSize, totalItems };
  }

  async findOne(customerId: number, actor: AuthenticatedUser) {
    this.assertOwnerOrPrivileged(customerId, actor);
    const customer = await this.customers.findOne({ where: { customerId } });
    if (!customer) throw new NotFoundException('Customer not found.');
    return customer;
  }

  async create(dto: CreateCustomerDto) {
    const duplicate = await this.customers.findOne({ where: { email: dto.email } });
    if (duplicate) throw new ConflictException('Email is already registered.');
    return this.customers.save(
      this.customers.create({
        ...dto,
        dateRegistered: new Date().toISOString().slice(0, 10),
      }),
    );
  }

  async update(customerId: number, dto: UpdateCustomerDto, actor: AuthenticatedUser) {
    this.assertOwnerOrPrivileged(customerId, actor);
    const customer = await this.customers.findOne({ where: { customerId } });
    if (!customer) throw new NotFoundException('Customer not found.');
    if (dto.email && dto.email !== customer.email) {
      const duplicate = await this.customers.findOne({ where: { email: dto.email } });
      if (duplicate) throw new ConflictException('Email is already registered.');
    }
    Object.assign(customer, dto);
    return this.customers.save(customer);
  }

  async remove(customerId: number) {
    const customer = await this.customers.findOne({ where: { customerId } });
    if (!customer) throw new NotFoundException('Customer not found.');
    await this.customers.softDelete(customerId);
  }

  private assertOwnerOrPrivileged(customerId: number, actor: AuthenticatedUser) {
    if (actor.role === Role.CUSTOMER && actor.customerId !== customerId) {
      throw new ForbiddenException('You may access only your own customer record.');
    }
    if (!Object.values(Role).includes(actor.role as Role)) {
      throw new ForbiddenException('This role is not allowed.');
    }
  }
}
