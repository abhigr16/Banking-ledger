const userModel = require('../model/user.model');
const jwt = require('jsonwebtoken');




async function authmiddleware(req, res, next) {
  try {
    const token = req.cookies.token || req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);//verify token
    const user = await userModel.findById(decoded.id);

    //check if user exists
    if (!user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    req.user = user;//add user to request object for further use

    next();//call next middleware

  } catch (error) {
    return res.status(401).json({ message: 'Unauthorized' });  //token is invalid
  }
}

async function authSystemUserMiddleware(req, res, next) {
  try {
    const token = req.cookies.token || req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);//verify token
    const user = await userModel.findById(decoded.id).select("+systemUser");

    //check if user exists
    if (!user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    //check if user is system user
    if (!user.systemUser) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    req.user = user;//add user to request object for further use

    next();//call next middleware

  } catch (error) {
    return res.status(401).json({ message: 'Unauthorized' });  //token is invalid
  }
}

module.exports = {
  authmiddleware,
  authSystemUserMiddleware
}