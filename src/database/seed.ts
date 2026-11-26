import 'reflect-metadata';
import 'dotenv/config';
import * as bcrypt from 'bcryptjs';
import { DataSource } from 'typeorm';
import { databaseEntities } from './database.entities';
import { Role } from '../common/enums/role.enum';
import { AccountStatus } from '../common/enums/account-status.enum';

const dataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 3306),
  username: process.env.DB_USERNAME ?? 'finance_app',
  password: process.env.DB_PASSWORD ?? 'change_me',
  database: process.env.DB_DATABASE ?? 'finance_db',
  entities: databaseEntities,
});

async function seed() {
  const seedPassword = process.env.SEED_PASSWORD;
  if (!seedPassword || seedPassword.length < 8) {
    throw new Error('Set SEED_PASSWORD to a local password with at least 8 characters.');
  }

  await dataSource.initialize();
  const customerRepo = dataSource.getRepository('customers');
  const staffRepo = dataSource.getRepository('bank_staff');
  const userRepo = dataSource.getRepository('user_accounts');
  const accountRepo = dataSource.getRepository('bank_accounts');
  const notificationRepo = dataSource.getRepository('notifications');

  let customer: any = await customerRepo.findOne({ where: { email: 'demo.customer@example.com' } });
  if (!customer) {
    customer = await customerRepo.save({
      firstName: 'Demo',
      lastName: 'Customer',
      email: 'demo.customer@example.com',
      phoneNumber: '+639170000000',
      address: 'Finance Demo Address',
      dateRegistered: new Date().toISOString().slice(0, 10),
    });
  }

  let staff: any = await staffRepo.findOne({ where: { email: 'demo.staff@finance.example.com' } });
  if (!staff) {
    staff = await staffRepo.save({
      firstName: 'Demo',
      lastName: 'Staff',
      email: 'demo.staff@finance.example.com',
      position: 'Bank Officer',
      hireDate: new Date().toISOString().slice(0, 10),
    });
  }

  let adminStaff: any = await staffRepo.findOne({ where: { email: 'demo.admin@finance.example.com' } });
  if (!adminStaff) {
    adminStaff = await staffRepo.save({
      firstName: 'Demo',
      lastName: 'Administrator',
      email: 'demo.admin@finance.example.com',
      position: 'System Administrator',
      hireDate: new Date().toISOString().slice(0, 10),
    });
  }

  const passwordHash = await bcrypt.hash(seedPassword, 12);
  const users = [
    {
      username: 'demo.customer',
      customerId: customer.customerId,
      staffId: null,
      role: Role.CUSTOMER,
    },
    {
      username: 'demo.staff',
      customerId: null,
      staffId: staff.staffId,
      role: Role.STAFF,
    },
    {
      username: 'demo.admin',
      customerId: null,
      staffId: adminStaff.staffId,
      role: Role.ADMIN,
    },
  ];
  for (const user of users) {
    const exists = await userRepo.findOne({ where: { username: user.username } });
    if (!exists) {
      await userRepo.save({
        ...user,
        passwordHash,
        accountStatus: AccountStatus.ACTIVE,
      });
    } else {
      exists.passwordHash = passwordHash;
      exists.customerId = user.customerId;
      exists.staffId = user.staffId;
      exists.role = user.role;
      exists.accountStatus = AccountStatus.ACTIVE;
      await userRepo.save(exists);
    }
  }

  const account = await accountRepo.findOne({ where: { accountNumber: '1000000001' } });
  if (!account) {
    await accountRepo.save({
      customerId: customer.customerId,
      accountNumber: '1000000001',
      accountType: 'Savings',
      balance: '10000.00',
      accountStatus: AccountStatus.ACTIVE,
      dateOpened: new Date().toISOString().slice(0, 10),
    });
  }

  const welcomeNotification = await notificationRepo.findOne({
    where: { customerId: customer.customerId, message: 'Welcome to the Finance Banking System.' },
  });
  if (!welcomeNotification) {
    await notificationRepo.save({
      customerId: customer.customerId,
      transactionId: null,
      message: 'Welcome to the Finance Banking System.',
      notificationType: 'System',
      dateSent: new Date(),
      isRead: false,
    });
  }

  console.log('Finance seed completed. Demo usernames: demo.customer, demo.staff, and demo.admin.');
  await dataSource.destroy();
}

seed().catch(async (error) => {
  console.error(error);
  if (dataSource.isInitialized) await dataSource.destroy();
  process.exitCode = 1;
});
