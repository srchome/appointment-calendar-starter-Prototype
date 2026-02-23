import 'dotenv/config';
import pkg from 'pg';

const { Pool } = pkg;

const pool = new Pool({
  user: process.env.PGUSER,
  host: process.env.PGHOST,
  database: process.env.PGDATABASE,
  password: process.env.PGPASSWORD,
  port: process.env.PGPORT,
});

try {
  const res = await pool.query('SELECT NOW()');
  console.log('✅ Connected to PostgreSQL:', res.rows[0]);
} catch (err) {
  console.error('❌ Connection failed:', err);
} finally {
  await pool.end();
}
