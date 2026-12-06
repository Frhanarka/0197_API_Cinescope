// Menjalankan db/schema.sql lalu db/seed.sql ke database pada DATABASE_URL.
// Pemakaian: npm run db:init
const fs = require('fs');
const path = require('path');
const pool = require('../src/config/db');

(async () => {
  try {
    for (const file of ['schema.sql', 'seed.sql']) {
      const sql = fs.readFileSync(path.join(__dirname, file), 'utf8');
      await pool.query(sql);
      console.log(`OK  ${file}`);
    }
    console.log('Database siap.');
  } catch (err) {
    console.error('Gagal inisialisasi database:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
})();
