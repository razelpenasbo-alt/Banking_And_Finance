import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { BankAccount } from '../entities/bank-account.entity';
import { Customer } from '../entities/customer.entity';
import { Role } from '../common/enums/role.enum';
import { AccountStatus } from '../common/enums/account-status.enum';
import { AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { CreateAccountDto } from './dto/create-account.dto';
import { UpdateAccountDto } from './dto/update-account.dto';

@Injectable()
export class AccountsService {
  constructor(
    @InjectRepository(BankAccount)
    private readonly accounts: Repository<BankAccount>,
    @InjectRepository(Customer)
    private readonly customers: Repository<Customer>,
  ) {}

  async findAll(actor: AuthenticatedUser, customerId?: number, page = 1, pageSize = 20) {
    if (actor.role === Role.CUSTOMER) {
      if (customerId && customerId !== actor.customerId) {
        throw new ForbiddenException('You may access only your own accounts.');
      }
      customerId = actor.customerId ?? -1;
    }
    const where: FindOptionsWhere<BankAccount> = customerId ? { customerId } : {};
    const [items, totalItems] = await this.accounts.findAndCount({
      where,
      order: { accountId: 'ASC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });
    return { items, page, pageSize, totalItems };
  }

  async findOne(accountId: number, actor: AuthenticatedUser) {
    const account = await this.accounts.findOne({ where: { accountId } });
    if (!account) throw new NotFoundException('Bank account not found.');
    this.assertOwnerOrPrivileged(account.customerId, actor);
    return account;
  }

  async create(dto: CreateAccountDto) {
    const customer = await this.customers.findOne({ where: { customerId: dto.customerId } });
    if (!customer) throw new NotFoundException('Customer not found.');
    const duplicate = await this.accounts.findOne({ where: { accountNumber: dto.accountNumber } });
    if (duplicate) throw new ConflictException('Account number already exists.');
    return this.accounts.save(
      this.accounts.create({
        ...dto,
        balance: '0.00',
        accountStatus: AccountStatus.ACTIVE,
        dateOpened: new Date().toISOString().slice(0, 10),
      }),
    );
  }

  async update(accountId: number, dto: UpdateAccountDto) {
    const account = await this.accounts.findOne({ where: { accountId } });
    if (!account) throw new NotFoundException('Bank account not found.');
    Object.assign(account, dto);
    return this.accounts.save(account);
  }

  async remove(accountId: number) {
    const account = await this.accounts.findOne({ where: { accountId } });
    if (!account) throw new NotFoundException('Bank account not found.');
    if (Number(account.balance) !== 0) {
      throw new ConflictException('Account must have zero balance before closure.');
    }
    await this.accounts.softDelete(accountId);
  }

  private assertOwnerOrPrivileged(customerId: number, actor: AuthenticatedUser) {
    if (actor.role === Role.CUSTOMER && actor.customerId !== customerId) {
      throw new ForbiddenException('You may access only your own accounts.');
    }
    if (![Role.CUSTOMER, Role.STAFF, Role.ADMIN].includes(actor.role as Role)) {
      throw new ForbiddenException('This role is not allowed.');
    }
  }
}
