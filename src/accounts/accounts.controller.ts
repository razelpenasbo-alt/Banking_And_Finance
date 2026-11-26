import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser, AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Role } from '../common/enums/role.enum';
import { AccountsService } from './accounts.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { UpdateAccountDto } from './dto/update-account.dto';

@ApiTags('accounts')
@Controller('accounts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class AccountsController {
  constructor(private readonly accountsService: AccountsService) {}

  @Get()
  @Roles(Role.CUSTOMER, Role.STAFF, Role.ADMIN)
  findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Query('customerId') customerId?: string,
    @Query('page') page = '1',
    @Query('pageSize') pageSize = '20',
  ) {
    return this.accountsService.findAll(
      user,
      customerId ? Number(customerId) : undefined,
      Number(page),
      Number(pageSize),
    );
  }

  @Get(':accountId')
  @Roles(Role.CUSTOMER, Role.STAFF, Role.ADMIN)
  findOne(
    @Param('accountId', ParseIntPipe) accountId: number,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.accountsService.findOne(accountId, user);
  }

  @Post()
  @Roles(Role.STAFF, Role.ADMIN)
  create(@Body() dto: CreateAccountDto) {
    return this.accountsService.create(dto);
  }

  @Patch(':accountId')
  @Roles(Role.STAFF, Role.ADMIN)
  update(
    @Param('accountId', ParseIntPipe) accountId: number,
    @Body() dto: UpdateAccountDto,
  ) {
    return this.accountsService.update(accountId, dto);
  }

  @Delete(':accountId')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('accountId', ParseIntPipe) accountId: number) {
    await this.accountsService.remove(accountId);
  }
}
