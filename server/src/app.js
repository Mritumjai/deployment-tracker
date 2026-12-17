const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const deploymentRoutes = require('./routes/deploymentRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/deployments', deploymentRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;