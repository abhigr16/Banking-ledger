const userModel = require('../model/user.model.js');
const jwt = require('jsonwebtoken');
const emailService = require('../services/email.service.js');

// POST /api/auth/register
async function userRegister(req, res) {
  try {
    const { name, email, password, systemUser } = req.body;

    // 1. Check if user already exists
    const isExists = await userModel.findOne({ email });
    if (isExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // 2. Create user
    const user = await userModel.create({ name, email, password, systemUser });

    // 3. Send registration email
    await emailService.sendRegistrationEmail(user.email, user.name);

    // 4. Sign JWT
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: '1d',
    });

    // 5. Set cookie
    res.cookie('token', token, { httpOnly: true });

    // 6. Send response
    res.status(201).json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

async function userLogin(req, res) {
  const { email, password } = req.body;
  const user = await userModel.findOne({ email }).select('+password');

  if (!user) {
    return res.status(400).json({
      message: "email or password is invalid"
    })
  }

  const ispasswordvalid = await user.comparePassword(password);

  if (!ispasswordvalid) {
    return res.status(400).json({
      message: "email or password is invalid"
    })
  }

  //Generate JWT
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: '1d',
  });

  //Set cookie
  res.cookie('token', token, { httpOnly: true });

  //Send response
  res.status(200).json({
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
    },
  });
}

module.exports = { userRegister, userLogin };