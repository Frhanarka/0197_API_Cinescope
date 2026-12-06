const env = require('./config/env');
const pool = require('./config/db');
const app = require('./app');

(async () => {
  try {
    await pool.query('SELECT 1');
    console.log('PostgreSQL terhubung.');
  } catch (err) {
    console.error('Gagal terhubung ke PostgreSQL:', err.message);
    process.exit(1);
  }

  // 0.0.0.0 agar dapat diakses emulator Android lewat http://10.0.2.2:PORT
  app.listen(env.port, '0.0.0.0', () => {
    console.log(`CineScope API di http://localhost:${env.port}/api`);
  });
})();
