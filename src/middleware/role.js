// requireAdmin: dipasang SETELAH verifyJWT.
const AppError = require('../utils/AppError');

const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'Admin') {
    return next(new AppError(403, 'Akses ditolak: khusus Admin'));
  }
  next();
};

module.exports = { requireAdmin };
