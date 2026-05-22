const mongoose = require("mongoose");

const ledgerSchema = new mongoose.Schema({

  account: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "account",
    required: [true, "Account is required"],
    index: true,
    immutable: true // cannot be changed after creation
  },

  transaction: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "transaction",
    required: [true, "Transaction is required"],
    index: true,
    immutable: true
  },

  amount: {
    type: Number,
    required: [true, "Amount is required"],
    immutable: true
  },

  type: {
    type: String,
    enum: ["debit", "credit"],
    required: [true, "Type is required"]
  },

  balanceAfter: {
    type: Number,
    required: [true, "Balance after is required"],
    immutable: true
  },

  createdAt: {
    type: Date,
    default: Date.now
  }

})

function preventModification() {
  if (this.isNew) return; // ✅ allow creation
  throw new Error("Ledger entries cannot be modified after creation");
}

ledgerSchema.pre("save", preventModification);
ledgerSchema.pre("updateOne", preventModification);
ledgerSchema.pre("findOneAndUpdate", preventModification);
ledgerSchema.pre("updateMany", preventModification);
ledgerSchema.pre("deleteOne", preventModification);
ledgerSchema.pre("deleteMany", preventModification);
ledgerSchema.pre("findOneAndReplace", preventModification);

const Ledger = mongoose.model("ledger", ledgerSchema);

module.exports = Ledger;