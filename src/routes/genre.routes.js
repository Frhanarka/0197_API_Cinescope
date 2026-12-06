const router = require('express').Router();
const genre = require('../controllers/genre.controller');
const { verifyJWT } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/role');

router.use(verifyJWT);

router.get('/', genre.list);                              // semua user login
router.post('/', requireAdmin, genre.create);
router.put('/:id', requireAdmin, genre.update);
router.delete('/:id', requireAdmin, genre.remove);

module.exports = router;
