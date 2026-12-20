const express = require('express');
const { body, validationResult } = require('express-validator');
const mongoose = require('mongoose');
const Duty = require('../models/Duty');
const User = require('../models/User');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
  next();
};
const dutyRules = [
  body('employeeId').isMongoId().withMessage('Select a valid employee'),
  body('dutyDate').isISO8601({ strict: true }).withMessage('Duty date must be a valid date'),
  body('startTime').matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage('Start time must use HH:mm format'),
  body('endTime').matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage('End time must use HH:mm format'),
  body('shift').isIn(['Morning', 'Evening', 'Night', 'Custom']).withMessage('Select a valid shift'),
  body('instructions').optional().isString().isLength({ max: 1000 }).withMessage('Instructions must be 1000 characters or fewer'),
  validate
];
const activeEmployee = async (id) => User.findOne({ _id: id, role: 'employee', isActive: true });

router.use(authenticate);

router.get('/my', requireRole('employee'), async (req, res, next) => {
  try {
    const duties = await Duty.find({ employeeId: req.user._id }).sort({ dutyDate: 1 });
    res.json({ duties });
  } catch (error) {
    next(error);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { employeeId: req.user._id };
    if (req.user.role === 'admin' && req.query.employeeId) {
      if (!mongoose.isValidObjectId(req.query.employeeId)) return res.status(400).json({ message: 'Invalid employee ID' });
      filter.employeeId = req.query.employeeId;
    }
    const duties = await Duty.find(filter)
      .populate('employeeId', 'name email employeeId isActive')
      .sort({ dutyDate: 1 });
    res.json({ duties });
  } catch (error) {
    next(error);
  }
});

router.post('/', requireRole('admin'), dutyRules, async (req, res, next) => {
  try {
    const employee = await activeEmployee(req.body.employeeId);
    if (!employee) return res.status(404).json({ message: 'Active employee not found' });
    const duty = await Duty.create({ ...req.body, assignedBy: req.user._id });
    res.status(201).json({ duty: await duty.populate('employeeId', 'name email employeeId') });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const duty = await Duty.findById(req.params.id).populate('employeeId', 'name email employeeId');
    if (!duty) return res.status(404).json({ message: 'Duty not found' });
    if (req.user.role !== 'admin' && duty.employeeId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You cannot view another employee’s duties' });
    }
    res.json({ duty });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', requireRole('admin'), [
  body('employeeId').optional().isMongoId(),
  body('dutyDate').optional().isISO8601({ strict: true }),
  body('startTime').optional().matches(/^([01]\d|2[0-3]):[0-5]\d$/),
  body('endTime').optional().matches(/^([01]\d|2[0-3]):[0-5]\d$/),
  body('shift').optional().isIn(['Morning', 'Evening', 'Night', 'Custom']),
  body('instructions').optional().isString().isLength({ max: 1000 }),
  validate
], async (req, res, next) => {
  try {
    const updates = {};
    for (const field of ['employeeId', 'dutyDate', 'startTime', 'endTime', 'shift', 'instructions']) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) updates[field] = req.body[field];
    }
    if (updates.employeeId && !await activeEmployee(updates.employeeId)) {
      return res.status(404).json({ message: 'Active employee not found' });
    }
    const duty = await Duty.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true })
      .populate('employeeId', 'name email employeeId');
    if (!duty) return res.status(404).json({ message: 'Duty not found' });
    res.json({ duty });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', requireRole('admin'), async (req, res, next) => {
  try {
    const duty = await Duty.findByIdAndDelete(req.params.id);
    if (!duty) return res.status(404).json({ message: 'Duty not found' });
    res.json({ message: 'Duty deleted' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
