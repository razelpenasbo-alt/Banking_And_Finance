import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { TransactionsService } from './transactions.service';

@ApiTags('transactions')
@Controller('transactions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Get()
  @Roles(Role.CUSTOMER, Role.STAFF, Role.ADMIN)
  findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Query('page') page = '1',
    @Query('pageSize') pageSize = '20',
  ) {
    return this.transactionsService.findAll(user, Number(page), Number(pageSize));
  }

  @Get(':transactionId')
  @Roles(Role.CUSTOMER, Role.STAFF, Role.ADMIN)
  findOne(
    @Param('transactionId', ParseIntPipe) transactionId: number,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.transactionsService.findOne(transactionId, user);
  }

  @Post()
  @Roles(Role.CUSTOMER, Role.STAFF, Role.ADMIN)
  create(@Body() dto: CreateTransactionDto, @CurrentUser() user: AuthenticatedUser) {
    return this.transactionsService.create(dto, user);
  }

  @Delete(':transactionId')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('transactionId', ParseIntPipe) transactionId: number) {
    await this.transactionsService.remove(transactionId);
  }
}
