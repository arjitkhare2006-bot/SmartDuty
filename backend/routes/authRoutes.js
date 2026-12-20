const express = require('express');
const { body, validationResult } = require('express-validator');
const { registerEmployee, registerAdmin, login, me, updateMe } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
  next();
};
const nameRule = body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2–100 characters');
const emailRule = body('email').trim().isEmail().withMessage('Enter a valid email address').normalizeEmail();
const passwordRule = body('password').isLength({ min: 8, max: 128 }).withMessage('Password must be at least 8 characters');

router.post('/admin/register', [nameRule, emailRule, passwordRule, body('registrationKey').isString().notEmpty(), validate], registerAdmin);
router.post('/admin/login', [emailRule, passwordRule, validate], (req, res, next) => {
  req.body.role = 'admin';
  login(req, res, next);
});
router.post('/register', [
  nameRule,
  emailRule,
  passwordRule,
  body('mobile').optional({ values: 'falsy' }).trim()
    .matches(/^\+?[0-9\s().-]{7,30}$/)
    .withMessage('Enter a valid mobile number'),
  validate
], registerEmployee);
router.post('/login', [emailRule, passwordRule, validate], (req, res, next) => {
  req.body.role = 'employee';
  login(req, res, next);
});
router.get('/me', authenticate, me);
router.put('/me', [
  authenticate,
  body('name').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2–100 characters'),
  body('mobile').optional().trim().isLength({ max: 30 }).withMessage('Mobile number must be 30 characters or fewer'),
  validate
], updateMe);

module.exports = router;
