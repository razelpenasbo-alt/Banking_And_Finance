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
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { CustomersService } from './customers.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';

@ApiTags('customers')
@Controller('customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Get()
  @ApiBearerAuth()
  @Roles(Role.STAFF, Role.ADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  findAll(@Query('page') page = '1', @Query('pageSize') pageSize = '20') {
    return this.customersService.findAll(Number(page), Number(pageSize));
  }

  @Get(':customerId')
  @ApiBearerAuth()
  @Roles(Role.CUSTOMER, Role.STAFF, Role.ADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  findOne(
    @Param('customerId', ParseIntPipe) customerId: number,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.customersService.findOne(customerId, user);
  }

  @Post()
  create(@Body() dto: CreateCustomerDto) {
    return this.customersService.create(dto);
  }

  @Patch(':customerId')
  @ApiBearerAuth()
  @Roles(Role.CUSTOMER, Role.STAFF, Role.ADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  update(
    @Param('customerId', ParseIntPipe) customerId: number,
    @Body() dto: UpdateCustomerDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.customersService.update(customerId, dto, user);
  }

  @Delete(':customerId')
  @ApiBearerAuth()
  @Roles(Role.ADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('customerId', ParseIntPipe) customerId: number) {
    await this.customersService.remove(customerId);
  }
}
