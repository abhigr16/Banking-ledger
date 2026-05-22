const transactionModel = require('../model/transaction.model');
const ledgerModel = require('../model/ledger.model');
const emailService = require('../services/email.service');
const accountModel = require('../model/account.model');
const mongoose = require('mongoose');

async function createTransaction(req, res) {
  const { fromAccount, toAccount, amount, idempotencyKey } = req.body;

  if (!fromAccount || !toAccount || !amount || !idempotencyKey) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  // ✅ find by _id not accountNumber
  const fromUserAccount = await accountModel.findById(fromAccount);
  const toUserAccount = await accountModel.findById(toAccount);

  if (!fromUserAccount || !toUserAccount) {
    return res.status(400).json({ message: 'Invalid account' });
  }

  const isTransactionExists = await transactionModel.findOne({ idempotencyKey });
  if (isTransactionExists) {
    if (isTransactionExists.status === 'completed') return res.status(200).json({ message: 'Transaction already completed' });
    if (isTransactionExists.status === 'pending') return res.status(200).json({ message: 'Transaction already in progress', transaction: isTransactionExists });
    if (isTransactionExists.status === 'failed') return res.status(200).json({ message: 'Transaction failed' });
    if (isTransactionExists.status === 'reversed') return res.status(200).json({ message: 'Transaction reversed' });
  }

  if (fromUserAccount.status !== 'active' || toUserAccount.status !== 'active') {
    return res.status(400).json({ message: 'Account is not active' });
  }

  // ✅ fetch both balances before session
  const fromBalance = await fromUserAccount.getbalancea();
  const toBalance = await toUserAccount.getbalancea();

  if (fromBalance < amount) {
    return res.status(400).json({ message: 'Insufficient balance' });
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const transaction = await transactionModel.create([{
      fromAccount: fromUserAccount._id,
      toAccount: toUserAccount._id,
      amount,
      idempotencyKey,
      status: 'pending'
    }], { session });

    await ledgerModel.create([{
      account: fromUserAccount._id,
      transaction: transaction[0]._id,
      amount: -amount,
      type: 'debit',
      balanceAfter: fromBalance - amount  // ✅
    }], { session });

    await ledgerModel.create([{
      account: toUserAccount._id,
      transaction: transaction[0]._id,
      amount: amount,
      type: 'credit',
      balanceAfter: toBalance + amount    // ✅
    }], { session });

    await transactionModel.updateOne(
      { _id: transaction[0]._id },
      { $set: { status: 'completed' } },
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    return res.status(200).json({ message: 'Transaction created successfully', transaction: { ...transaction[0].toObject(), status: 'completed' } });

  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    return res.status(500).json({ message: err.message });
  }
}

async function initiateFunds(req, res) {
  const { toaccount, amount, idempotencyKey } = req.body;

  if (!toaccount || !amount || !idempotencyKey) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const toUserAccount = await accountModel.findById(toaccount);
  if (!toUserAccount) {
    return res.status(404).json({ message: 'Account not found' });
  }

  const fromUserAccount = await accountModel.findOne({ user: req.user._id });
  if (!fromUserAccount) {
    return res.status(404).json({ message: 'System account not found' });
  }

  if (!req.user.systemUser) {
    return res.status(403).json({ message: 'Not a system user' });
  }

  // ✅ fetch balances BEFORE session
  const fromBalance = await fromUserAccount.getbalancea();
  const toBalance = await toUserAccount.getbalancea();

  // ✅ ONE session only
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const transaction = await transactionModel.create([{
      fromAccount: fromUserAccount._id,
      toAccount: toUserAccount._id,
      amount,
      idempotencyKey,
      status: 'pending'
    }], { session });

    await ledgerModel.create([{
      account: fromUserAccount._id,
      transaction: transaction[0]._id,
      amount: -amount,
      type: 'debit',
      balanceAfter: fromBalance - amount
    }], { session });

    await ledgerModel.create([{
      account: toUserAccount._id,
      transaction: transaction[0]._id,
      amount: amount,
      type: 'credit',
      balanceAfter: toBalance + amount
    }], { session });

    await transactionModel.updateOne(
      { _id: transaction[0]._id },
      { $set: { status: 'completed' } },
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    return res.status(200).json({ message: 'Transaction created successfully', transaction: { ...transaction[0].toObject(), status: 'completed' } });

  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    console.error(err);
    return res.status(500).json({ message: err.message });
  }
}

module.exports = {
  createTransaction,
  initiateFunds
};