const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');



const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Email is required'],
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email'],
    unique: [true, 'Email already exists']
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters long'],
    select: false // Don't include password in queries by default
  },
  systemUser: {
    type: Boolean,
    default: false,
    immutable: true,
    select: false
  }
}, {
  timestamps: true // Add createdAt and updatedAt fields
});

userSchema.pre('save', async function () {
  // Hash password before saving
  if (!this.isModified('password')) {
    return
  }
  // Hash password
  const hash = bcrypt.hashSync(this.password, 10);
  this.password = hash;

});
// Compare password method
userSchema.methods.comparePassword = function (password) {
  return bcrypt.compareSync(password, this.password);
};

const User = mongoose.model('User', userSchema);




module.exports = User;