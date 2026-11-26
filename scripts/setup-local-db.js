const fs = require('fs');
const mysql = require('mysql2/promise');

async function main() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_ROOT_USERNAME || 'root',
    password: process.env.DB_ROOT_PASSWORD || '',
    multipleStatements: true,
  });

  const schema = fs.readFileSync('database/finance_schema.sql', 'utf8');
  await connection.query(schema);
  await connection.query(
    "CREATE USER IF NOT EXISTS 'finance_app'@'localhost' IDENTIFIED BY 'change_me'; " +
      "GRANT ALL PRIVILEGES ON finance_db.* TO 'finance_app'@'localhost'; " +
      'FLUSH PRIVILEGES;',
  );
  await connection.end();
  console.log('finance_db schema and finance_app user are ready.');
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
