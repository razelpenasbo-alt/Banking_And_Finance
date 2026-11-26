const mysql = require('mysql2/promise');

async function main() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USERNAME || 'finance_app',
    password: process.env.DB_PASSWORD || 'change_me',
    database: process.env.DB_DATABASE || 'finance_db',
  });
  const [rows] = await connection.query(
    'SELECT table_name AS tableName, table_rows AS rowCount FROM information_schema.tables WHERE table_schema = DATABASE() ORDER BY table_name',
  );
  console.table(rows);
  await connection.end();
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
