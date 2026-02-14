const mongoose = require('mongoose');

const goalSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  // Critères SMART
  specific: {
    type: String,
    required: true
  },
  measurable: {
    metrics: [{ type: String }],
    targetValue: { type: Number },
    currentValue: { type: Number, default: 0 }
  },
  timebound: {
    startDate: { type: Date, default: Date.now },
    targetDate: { type: Date, required: true },
    estimatedCompletionDate: { type: Date }
  },
  priority: {
    type: Number,
    min: 1,
    max: 5,
    default: 3
  },
  progress: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  status: {
    type: String,
    enum: ['not_started', 'in_progress', 'completed', 'on_hold'],
    default: 'not_started'
  },
  tags: [{
    type: String,
    trim: true
  }],
  completionDate: {
    type: Date
  }
}, { timestamps: true });

const Goal = mongoose.model('Goal', goalSchema);

module.exports = Goal;