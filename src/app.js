const express = require('express');
const cors = require('cors');
const { success } = require('./utils/response');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => success(res, { status: 'ok' }, 'CineScope API berjalan'));

app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/genres', require('./routes/genre.routes'));
app.use('/api/movies', require('./routes/movie.routes'));
// Modul berikutnya dipasang di sini:
// app.use('/api/watchlist', ...); app.use('/api/reviews', ...);
// app.use('/api/users', ...); app.use('/api/tmdb', ...);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
