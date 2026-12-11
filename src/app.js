const express = require('express');
const path = require('path');
const paisRoutes = require('./routes/paisRoutes');
const { NotFoundError, ValidationError } = require('./errors');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use('/api/paises', paisRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Recurso no encontrado.' });
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  if (error instanceof ValidationError) {
    return res.status(400).json({ error: error.message });
  }
  if (error instanceof NotFoundError) {
    return res.status(404).json({ error: error.message });
  }
  if (error.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ error: 'Ya existe un país con ese nombre.' });
  }
  if (error instanceof SyntaxError && 'body' in error) {
    return res.status(400).json({ error: 'El JSON enviado no es válido.' });
  }

  console.error(error);
  return res.status(500).json({ error: 'Ocurrió un error interno del servidor.' });
});

module.exports = app;