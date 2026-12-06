const router = require('express').Router();
const tmdb = require('../controllers/tmdb.controller');
const { verifyJWT } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/role');

// Semua endpoint TMDB khusus Admin.
router.use(verifyJWT, requireAdmin);

router.get('/search', tmdb.search);
router.get('/popular', tmdb.popular);
router.post('/import', tmdb.importMovie);

module.exports = router;
