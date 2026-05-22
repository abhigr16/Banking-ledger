const express = require('express');
const accountController = require('../controller/account.controller');
const authMiddleware = require('../middleware/auth.middleware');

const router = express.Router();

router.post('/', authMiddleware.authmiddleware, accountController.createAccount);


router.get('/', authMiddleware.authmiddleware, accountController.getAccounts);

router.get("/balance/:id", authMiddleware.authmiddleware, accountController.getAccountBalance);

module.exports = router;
