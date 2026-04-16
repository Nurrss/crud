const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const { errorMiddleware } = require('./middleware/error.middleware');

function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.use('/api', routes);

  app.use((_req, res) => {
    res.status(404).json({ error: 'Маршрут не найден' });
  });

  app.use(errorMiddleware);

  return app;
}

module.exports = { createApp };
