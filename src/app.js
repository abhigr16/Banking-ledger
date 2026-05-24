const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');

const app = express();

app.use(cors({
  origin: ['http://localhost:3000', 'https://banking-frontend-tau.vercel.app/'],
  credentials: true
}));

app.use(express.json());
app.use(cookieParser());

// routes
const accountRoutes = require('./routes/account.routes');
const authRoutes = require('./routes/auth.routes');
const transactionRoutes = require('./routes/transaction.routes');

app.use('/api/auth', authRoutes);
app.use('/api/accounts', accountRoutes);
app.use('/api/transaction', transactionRoutes);

module.exports = app;