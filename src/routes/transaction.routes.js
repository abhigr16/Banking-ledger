const express = require("express");
const authMiddleware = require("../middleware/auth.middleware");
const transactionController = require("../controller/transaction.controller");
const transactionRouter = express.Router();

transactionRouter.post("/", authMiddleware.authmiddleware, transactionController.createTransaction);

// post/api/transactions/sytem/initiate-funds
transactionRouter.post("/system/initial-funds", authMiddleware.authSystemUserMiddleware, transactionController.initiateFunds);

module.exports = transactionRouter;



