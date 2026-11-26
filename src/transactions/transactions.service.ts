import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { BankAccount } from '../entities/bank-account.entity';
import { Transaction } from '../entities/transaction.entity';
import { Role } from '../common/enums/role.enum';
import { AccountStatus } from '../common/enums/account-status.enum';
import { TransactionType } from '../common/enums/transaction-type.enum';
import { TransactionStatus } from '../common/enums/transaction-status.enum';
import { AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { CreateTransactionDto } from './dto/create-transaction.dto';

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactions: Repository<Transaction>,
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async findAll(actor: AuthenticatedUser, page = 1, pageSize = 20) {
    const query = this.transactions
      .createQueryBuilder('transaction')
      .leftJoinAndSelect('transaction.account', 'account')
      .orderBy('transaction.transactionId', 'DESC')
      .skip((page - 1) * pageSize)
      .take(pageSize);

    if (actor.role === Role.CUSTOMER) {
      query.andWhere('account.customer_id = :customerId', { customerId: actor.customerId ?? -1 });
    }

    const [items, totalItems] = await query.getManyAndCount();
    return { items, page, pageSize, totalItems };
  }

  async findOne(transactionId: number, actor: AuthenticatedUser) {
    const transaction = await this.transactions.findOne({
      where: { transactionId },
      relations: { account: true },
    });
    if (!transaction) throw new NotFoundException('Transaction not found.');
    if (actor.role === Role.CUSTOMER && transaction.account.customerId !== actor.customerId) {
      throw new ForbiddenException('You may access only your own transactions.');
    }
    return transaction;
  }

  async create(dto: CreateTransactionDto, actor: AuthenticatedUser) {
    return this.dataSource.transaction(async (manager) => {
      const accounts = manager.getRepository(BankAccount);
      const transactions = manager.getRepository(Transaction);
      const source = await accounts.findOne({ where: { accountId: dto.accountId } });
      if (!source) throw new NotFoundException('Source account not found.');
      if (actor.role === Role.CUSTOMER && source.customerId !== actor.customerId) {
        throw new ForbiddenException('You may transact only on your own account.');
      }
      if (source.accountStatus !== AccountStatus.ACTIVE) {
        throw new ConflictException('Source account is not active.');
      }

      const amount = Number(dto.amount);
      let target: BankAccount | null = null;
      if (dto.transactionType === TransactionType.TRANSFER) {
        if (!dto.relatedAccountId || dto.relatedAccountId === dto.accountId) {
          throw new ConflictException('A transfer requires a different related account.');
        }
        target = await accounts.findOne({ where: { accountId: dto.relatedAccountId } });
        if (!target || target.accountStatus !== AccountStatus.ACTIVE) {
          throw new NotFoundException('Related account is not active or does not exist.');
        }
      }

      const currentBalance = Number(source.balance);
      if (
        (dto.transactionType === TransactionType.WITHDRAWAL ||
          dto.transactionType === TransactionType.TRANSFER) &&
        currentBalance < amount
      ) {
        throw new ConflictException('Insufficient account balance.');
      }

      if (dto.transactionType === TransactionType.DEPOSIT) {
        source.balance = (currentBalance + amount).toFixed(2);
      } else {
        source.balance = (currentBalance - amount).toFixed(2);
      }
      await accounts.save(source);

      if (target) {
        target.balance = (Number(target.balance) + amount).toFixed(2);
        await accounts.save(target);
      }

      return transactions.save(
        transactions.create({
          accountId: source.accountId,
          relatedAccountId: target?.accountId ?? null,
          transactionType: dto.transactionType as TransactionType,
          amount: amount.toFixed(2),
          transactionDate: new Date(),
          description: dto.description ?? null,
          transactionStatus: TransactionStatus.COMPLETED,
        }),
      );
    });
  }

  async remove(transactionId: number) {
    const transaction = await this.transactions.findOne({ where: { transactionId } });
    if (!transaction) throw new NotFoundException('Transaction not found.');
    await this.transactions.delete(transactionId);
  }
}
