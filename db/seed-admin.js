// Membuat akun Admin pertama (SRS: akun Admin disediakan lewat mekanisme sistem).
// Pemakaian: set ADMIN_NAMA, ADMIN_EMAIL, ADMIN_PASSWORD di .env lalu npm run db:seed-admin
const pool = require('../src/config/db');
const { hashPassword } = require('../src/utils/hash');

(async () => {
  const nama = (process.env.ADMIN_NAMA || 'Administrator').trim();
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';

  try {
    if (!email || password.length < 6) {
      throw new Error('ADMIN_EMAIL wajib diisi dan ADMIN_PASSWORD minimal 6 karakter.');
    }
    const exists = await pool.query('SELECT user_id, role FROM users WHERE lower(email) = $1', [email]);
    if (exists.rowCount) {
      console.log(`Akun ${email} sudah ada (role: ${exists.rows[0].role}). Tidak ada perubahan.`);
      return;
    }
    const hash = await hashPassword(password);
    await pool.query(
      `INSERT INTO users (nama, email, password, role) VALUES ($1, $2, $3, 'Admin')`,
      [nama, email, hash]
    );
    console.log(`Admin dibuat: ${email}`);
  } catch (err) {
    console.error('Gagal membuat admin:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
})();
