const router = require('express').Router();
const movie = require('../controllers/movie.controller');
const { verifyJWT } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/role');

router.use(verifyJWT);

router.get('/', movie.list);                              // semua user login
router.get('/:id', movie.detail);
router.post('/', requireAdmin, movie.create);
router.put('/:id', requireAdmin, movie.update);
router.delete('/:id', requireAdmin, movie.remove);

module.exports = router;
