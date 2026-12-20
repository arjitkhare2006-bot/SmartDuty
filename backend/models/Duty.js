const mongoose = require('mongoose');

const dutySchema = new mongoose.Schema(
  {
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    dutyDate: { type: Date, required: true },
    startTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    endTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    shift: { type: String, enum: ['Morning', 'Evening', 'Night', 'Custom'], required: true },
    instructions: { type: String, trim: true, maxlength: 1000, default: '' },
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: true }
);

dutySchema.index({ employeeId: 1, dutyDate: 1 }, { unique: true });

module.exports = mongoose.model('Duty', dutySchema);
