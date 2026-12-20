const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    mobile: user.mobile,
    employeeId: user.employeeId,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt
  };
}

function issueToken(user) {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is required');
  const token = jwt.sign({ sub: user._id.toString(), role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d'
  });
  return { token, user: publicUser(user) };
}

async function registerEmployee(req, res, next) {
  try {
    const { name, email, mobile, password } = req.body;
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, mobile, password: passwordHash, role: 'employee' });
    res.status(201).json(issueToken(user));
  } catch (error) {
    next(error);
  }
}

async function registerAdmin(req, res, next) {
  try {
    const configuredKey = process.env.ADMIN_REGISTRATION_KEY;
    if (!configuredKey) return res.status(503).json({ message: 'Admin registration is not configured' });
    if (req.body.registrationKey !== configuredKey) {
      return res.status(403).json({ message: 'Invalid admin registration key' });
    }
    const passwordHash = await bcrypt.hash(req.body.password, 12);
    const user = await User.create({
      name: req.body.name,
      email: req.body.email,
      password: passwordHash,
      role: 'admin'
    });
    res.status(201).json(issueToken(user));
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const user = await User.findOne({ email: req.body.email.toLowerCase() }).select('+password');
    const valid = user && await bcrypt.compare(req.body.password, user.password);
    if (!valid || !user.isActive || user.role !== req.body.role) {
      return res.status(401).json({ message: 'Email or password is incorrect' });
    }
    res.json(issueToken(user));
  } catch (error) {
    next(error);
  }
}

function me(req, res) {
  res.json({ user: publicUser(req.user) });
}

async function updateMe(req, res, next) {
  try {
    for (const field of ['name', 'mobile']) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        req.user[field] = req.body[field];
      }
    }
    await req.user.save();
    res.json({ user: publicUser(req.user) });
  } catch (error) {
    next(error);
  }
}

module.exports = { registerEmployee, registerAdmin, login, me, updateMe };
