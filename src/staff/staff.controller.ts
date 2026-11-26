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
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateStaffDto } from './dto/create-staff.dto';
import { UpdateStaffDto } from './dto/update-staff.dto';
import { StaffService } from './staff.service';

@ApiTags('staff')
@Controller('staff')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@UseGuards(JwtAuthGuard, RolesGuard)
export class StaffController {
  constructor(private readonly staffService: StaffService) {}

  @Get()
  findAll() {
    return this.staffService.findAll();
  }

  @Get(':staffId')
  findOne(@Param('staffId', ParseIntPipe) staffId: number) {
    return this.staffService.findOne(staffId);
  }

  @Post()
  create(@Body() dto: CreateStaffDto) {
    return this.staffService.create(dto);
  }

  @Patch(':staffId')
  update(@Param('staffId', ParseIntPipe) staffId: number, @Body() dto: UpdateStaffDto) {
    return this.staffService.update(staffId, dto);
  }

  @Delete(':staffId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('staffId', ParseIntPipe) staffId: number) {
    await this.staffService.remove(staffId);
  }
}
