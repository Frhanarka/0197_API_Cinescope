const bcrypt = require('bcryptjs');

const ROUNDS = 10;
// Hash tiruan agar waktu respons login tidak membocorkan apakah email terdaftar.
const DUMMY_HASH = bcrypt.hashSync('dummy-password', ROUNDS);

const hashPassword = (plain) => bcrypt.hash(plain, ROUNDS);
const comparePassword = (plain, hash) => bcrypt.compare(plain, hash);

module.exports = { hashPassword, comparePassword, DUMMY_HASH };
