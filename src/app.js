const express = require('express');
const cookieParser = require('cookie-parser');




const app = express();

app.use(express.json()); //middleware(express ka server capable banata hai JSON data receive karne ke liye)
app.use(cookieParser());


//routes
const accountRoutes = require('./routes/account.routes');
const authRoutes = require('./routes/auth.routes');
const transactionRoutes = require('./routes/transaction.routes');


//middleware
app.use('/api/auth', authRoutes);
app.use('/api/accounts', accountRoutes);
app.use('/api/transaction', transactionRoutes);


module.exports = app;
