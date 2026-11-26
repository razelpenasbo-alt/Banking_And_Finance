import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { UserAccount } from '../entities/user-account.entity';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { AccountStatus } from '../common/enums/account-status.enum';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(UserAccount)
    private readonly userAccounts: Repository<UserAccount>,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async login(dto: LoginDto) {
    const user = await this.userAccounts.findOne({
      where: { username: dto.username },
      select: [
        'userAccountId',
        'customerId',
        'staffId',
        'username',
        'passwordHash',
        'role',
        'accountStatus',
        'createdAt',
      ],
    });

    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid username or password.');
    }
    if (user.accountStatus !== AccountStatus.ACTIVE) {
      throw new ForbiddenException('This user account is not active.');
    }

    return this.issueTokens(user);
  }

  async refresh(dto: RefreshTokenDto) {
    try {
      const payload = await this.jwt.verifyAsync(dto.refreshToken, {
        secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
      });
      if (payload.type !== 'refresh') throw new UnauthorizedException();

      const user = await this.userAccounts.findOne({
        where: { userAccountId: payload.sub },
        select: [
          'userAccountId',
          'customerId',
          'staffId',
          'username',
          'role',
          'accountStatus',
          'createdAt',
        ],
      });
      if (!user || user.accountStatus !== AccountStatus.ACTIVE) {
        throw new UnauthorizedException();
      }
      return this.issueTokens(user);
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token.');
    }
  }

  async me(user: { sub: number }) {
    const account = await this.userAccounts.findOne({
      where: { userAccountId: user.sub },
      select: [
        'userAccountId',
        'customerId',
        'staffId',
        'username',
        'role',
        'accountStatus',
        'createdAt',
      ],
    });
    if (!account) throw new UnauthorizedException('User account no longer exists.');
    return account;
  }

  private async issueTokens(user: UserAccount) {
    const claims = {
      sub: user.userAccountId,
      username: user.username,
      role: user.role,
      customerId: user.customerId,
      staffId: user.staffId,
    };
    const accessToken = await this.jwt.signAsync(claims);
    const refreshToken = await this.jwt.signAsync(
      { sub: user.userAccountId, type: 'refresh' },
      {
        secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
        expiresIn: this.config.get<string>('JWT_REFRESH_EXPIRES_IN', '7d') as any,
      },
    );
    return {
      tokenType: 'Bearer',
      accessToken,
      refreshToken,
      expiresIn: this.config.get<string>('JWT_EXPIRES_IN', '15m'),
      user: {
        userAccountId: user.userAccountId,
        customerId: user.customerId,
        staffId: user.staffId,
        username: user.username,
        role: user.role,
      },
    };
  }
}
