require('dotenv').config();

const required = ['DATABASE_URL', 'JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET'];
const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`Variabel environment belum diisi: ${missing.join(', ')} (lihat .env.example)`);
  process.exit(1);
}

module.exports = {
  port: Number(process.env.PORT) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: process.env.DATABASE_URL,
  dbSsl: process.env.DB_SSL === 'true',
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    accessExpiresIn: process.env.ACCESS_TOKEN_EXPIRES || '15m',
    refreshExpiresIn: process.env.REFRESH_TOKEN_EXPIRES || '7d',
  },
  tmdb: {
    // Boleh berupa API Key v3 (32 karakter) atau Read Access Token v4 (diawali "eyJ").
    apiKey: (process.env.TMDB_API_KEY || '').trim(),
    baseUrl: process.env.TMDB_BASE_URL || 'https://api.themoviedb.org/3',
    imageBase: 'https://image.tmdb.org/t/p/w500',
  },
};
