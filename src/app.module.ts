import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { databaseEntities } from './database/database.entities';
import { AccountsModule } from './accounts/accounts.module';
import { CustomersModule } from './customers/customers.module';
import { NotificationsModule } from './notifications/notifications.module';
import { StaffModule } from './staff/staff.module';
import { TransactionsModule } from './transactions/transactions.module';
import { HealthController } from './health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql' as const,
        host: config.get<string>('DB_HOST', 'localhost'),
        port: Number(config.get<string>('DB_PORT', '3306')),
        username: config.get<string>('DB_USERNAME', 'finance_app'),
        password: config.get<string>('DB_PASSWORD', 'change_me'),
        database: config.get<string>('DB_DATABASE', 'finance_db'),
        entities: databaseEntities,
        synchronize: config.get<string>('DB_SYNCHRONIZE', 'false') === 'true',
        timezone: 'Z',
      }),
    }),
    AuthModule,
    CustomersModule,
    AccountsModule,
    TransactionsModule,
    NotificationsModule,
    StaffModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
