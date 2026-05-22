const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({

  fromAccount: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "account",
    required: [true, "From account is required"],
    index: true
  },

  toAccount: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "account",
    required: [true, "To account is required"],
    index: true
  },

  amount: {
    type: Number,
    required: [true, "Amount is required"]
  },

  currency: {
    type: String,
    required: [true, "Currency is required"],
    default: "INR"
  },

  status: {
    type: String,
    enum: {
      values: ["pending", "completed", "failed"],
      message: "Status must be pending, completed or failed"
    },
    default: "pending"
  },
  idempotencyKey: {
    type: String,
    required: [true, "Idempotency key is required"],
    unique: true,
    index: true
  }

}, {
  timestamps: true
})

const Transaction = mongoose.model("transaction", transactionSchema);

module.exports = Transaction;
