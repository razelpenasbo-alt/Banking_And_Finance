CREATE DATABASE IF NOT EXISTS finance_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE finance_db;

CREATE TABLE IF NOT EXISTS customers (
  customer_id INT AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(50) NOT NULL,
  last_name VARCHAR(50) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  phone_number VARCHAR(20) NOT NULL,
  address VARCHAR(255) NOT NULL,
  date_registered DATE NOT NULL,
  deleted_at DATETIME NULL
);

CREATE TABLE IF NOT EXISTS bank_staff (
  staff_id INT AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(50) NOT NULL,
  last_name VARCHAR(50) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  position VARCHAR(40) NOT NULL,
  hire_date DATE NOT NULL,
  deleted_at DATETIME NULL
);

CREATE TABLE IF NOT EXISTS user_accounts (
  user_account_id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NULL UNIQUE,
  staff_id INT NULL UNIQUE,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL,
  account_status VARCHAR(20) NOT NULL DEFAULT 'Active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_user_customer FOREIGN KEY (customer_id) REFERENCES customers(customer_id),
  CONSTRAINT fk_user_staff FOREIGN KEY (staff_id) REFERENCES bank_staff(staff_id),
  CONSTRAINT chk_user_role CHECK (role IN ('Customer', 'Staff', 'Admin')),
  CONSTRAINT chk_user_status CHECK (account_status IN ('Active', 'Suspended', 'Closed')),
  CONSTRAINT chk_user_owner CHECK ((customer_id IS NOT NULL AND staff_id IS NULL) OR (customer_id IS NULL AND staff_id IS NOT NULL))
);

CREATE TABLE IF NOT EXISTS bank_accounts (
  account_id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  account_number VARCHAR(30) NOT NULL UNIQUE,
  account_type VARCHAR(20) NOT NULL,
  balance DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  account_status VARCHAR(20) NOT NULL DEFAULT 'Active',
  date_opened DATE NOT NULL,
  deleted_at DATETIME NULL,
  CONSTRAINT fk_account_customer FOREIGN KEY (customer_id) REFERENCES customers(customer_id),
  CONSTRAINT chk_account_type CHECK (account_type IN ('Savings', 'Checking')),
  CONSTRAINT chk_account_balance CHECK (balance >= 0),
  CONSTRAINT chk_account_status CHECK (account_status IN ('Active', 'Suspended', 'Closed'))
);

CREATE TABLE IF NOT EXISTS transactions (
  transaction_id INT AUTO_INCREMENT PRIMARY KEY,
  account_id INT NOT NULL,
  related_account_id INT NULL,
  transaction_type VARCHAR(20) NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  transaction_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  description VARCHAR(255) NULL,
  transaction_status VARCHAR(20) NOT NULL DEFAULT 'Completed',
  CONSTRAINT fk_transaction_account FOREIGN KEY (account_id) REFERENCES bank_accounts(account_id),
  CONSTRAINT fk_transaction_related_account FOREIGN KEY (related_account_id) REFERENCES bank_accounts(account_id),
  CONSTRAINT chk_transaction_type CHECK (transaction_type IN ('Deposit', 'Withdrawal', 'Transfer')),
  CONSTRAINT chk_transaction_amount CHECK (amount > 0),
  CONSTRAINT chk_transaction_status CHECK (transaction_status IN ('Completed', 'Pending', 'Failed'))
);

CREATE TABLE IF NOT EXISTS notifications (
  notification_id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  transaction_id INT NULL,
  message VARCHAR(255) NOT NULL,
  notification_type VARCHAR(40) NOT NULL,
  date_sent DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  CONSTRAINT fk_notification_customer FOREIGN KEY (customer_id) REFERENCES customers(customer_id),
  CONSTRAINT fk_notification_transaction FOREIGN KEY (transaction_id) REFERENCES transactions(transaction_id)
);

CREATE INDEX idx_accounts_customer ON bank_accounts(customer_id);
CREATE INDEX idx_transactions_account_date ON transactions(account_id, transaction_date);
CREATE INDEX idx_notifications_customer_read ON notifications(customer_id, is_read);

