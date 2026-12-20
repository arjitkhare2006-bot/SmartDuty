const mongoose = require('mongoose');
const crypto = require('crypto');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      maxlength: 254
    },
    mobile: { type: String, trim: true, default: '', maxlength: 30 },
    password: { type: String, required: true, select: false, minlength: 8 },
    employeeId: { type: String, unique: true, sparse: true, immutable: true },
    role: { type: String, enum: ['admin', 'employee'], required: true, immutable: true },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: { createdAt: true, updatedAt: true } }
);

userSchema.pre('validate', function generateEmployeeId() {
  if (this.role === 'employee' && !this.employeeId) {
    this.employeeId = `SD-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  }
});

module.exports = mongoose.model('User', userSchema);
