const express = require('express');
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
  next();
};

router.use(authenticate, requireRole('admin'));

router.post('/', [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2–100 characters'),
  body('email').trim().isEmail().withMessage('Enter a valid email address').normalizeEmail(),
  body('mobile').optional({ values: 'falsy' }).trim().isLength({ max: 30 }),
  body('password').isLength({ min: 8, max: 128 }).withMessage('Password must be 8–128 characters'),
  validate
], async (req, res, next) => {
  try {
    const password = await bcrypt.hash(req.body.password, 12);
    const employee = await User.create({
      name: req.body.name,
      email: req.body.email,
      mobile: req.body.mobile,
      password,
      role: 'employee'
    });
    const employeeData = employee.toObject();
    delete employeeData.password;
    res.status(201).json({ employee: employeeData });
  } catch (error) {
    next(error);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const query = { role: 'employee' };
    if (req.query.search) {
      const search = req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [{ name: new RegExp(search, 'i') }, { employeeId: new RegExp(search, 'i') }];
    }
    const employees = await User.find(query).sort({ createdAt: -1 }).select('-password');
    res.json({ employees });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const employee = await User.findOne({ _id: req.params.id, role: 'employee' }).select('-password');
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    res.json({ employee });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', [
  body('name').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2–100 characters'),
  body('mobile').optional().trim().isLength({ max: 30 }),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
  validate
], async (req, res, next) => {
  try {
    const updates = {};
    for (const field of ['name', 'mobile', 'isActive']) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) updates[field] = req.body[field];
    }
    const employee = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'employee' },
      updates,
      { new: true, runValidators: true }
    ).select('-password');
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    res.json({ employee });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const employee = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'employee' },
      { isActive: false },
      { new: true }
    ).select('-password');
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    res.json({ message: 'Employee deactivated', employee });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
