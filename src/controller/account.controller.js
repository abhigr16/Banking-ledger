const accountModel = require('../model/account.model');

async function createAccount(req, res) {
  const user = req.user;
  const account = await accountModel.create({ user: user._id });
  res.status(201).json(account);
}


async function getAccounts(req, res) {
  const user = req.user;
  const accounts = await accountModel.find({ user: user._id });
  res.status(200).json(accounts);
}

async function getAccountBalance(req, res) {
  const { id } = req.params;

  console.log('Account ID:', id);
  console.log('User ID:', req.user._id);

  const account = await accountModel.findOne({ _id: id, user: req.user._id });
  console.log('Account found:', account);

  if (!account) {
    return res.status(404).json({ message: 'Account not found' });
  }

  const balance = await account.getbalancea();
  res.status(200).json({ id: account._id, balance: balance.toString() });
}

module.exports = {
  createAccount,
  getAccounts,
  getAccountBalance
};
