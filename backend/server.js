require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const dutyRoutes = require('./routes/dutyRoutes');
const { notFound, errorHandler } = require('./middleware/errors');

const app = express();
app.disable('x-powered-by');
app.use(helmet());
const configuredOrigins = (process.env.CLIENT_ORIGINS || process.env.CLIENT_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);
const allowedOrigins = new Set([
  'https://smart-duty-phi.vercel.app',
  ...configuredOrigins,
  ...(process.env.NODE_ENV === 'production' ? [] : ['http://localhost:5173'])
]);
app.use(cors({
  origin(origin, callback) {
    const isSmartDutyPreview = /^https:\/\/smart-duty-[a-z0-9-]+-arjit-khare\.vercel\.app$/i.test(origin || '');
    callback(null, !origin || allowedOrigins.has(origin) || isSmartDutyPreview);
  },
  methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: false,
  optionsSuccessStatus: 204
}));
app.use(express.json({ limit: '20kb' }));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 100 }));
app.use('/api', (req, res, next) => {
  if (!process.env.JWT_SECRET) return next(new Error('JWT_SECRET is required'));
  next();
});
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/duties', dutyRoutes);
app.use(notFound);
app.use(errorHandler);

const port = Number(process.env.PORT) || 5000;
connectDB()
  .then(() => app.listen(port, () => console.log(`SmartDuty API listening on port ${port}`)))
  .catch((error) => {
    console.error('Unable to start SmartDuty API:', error.message);
    process.exit(1);
  });
