const mongoose = require('mongoose');

const timeBlockSchema = new mongoose.Schema({
  startTime: {
    type: Date,
    required: true
  },
  endTime: {
    type: Date,
    required: true
  },
  task: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task'
  },
  subtask: {
    type: mongoose.Schema.Types.ObjectId
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  type: {
    type: String,
    enum: ['focus', 'break', 'routine', 'meeting', 'learning', 'exercise'],
    default: 'focus'
  },
  completed: {
    type: Boolean,
    default: false
  },
  actualStartTime: {
    type: Date
  },
  actualEndTime: {
    type: Date
  },
  // Algorithme d'optimisation
  energyRequirement: {
    type: Number,
    min: 1,
    max: 5,
    default: 3
  }
});

const scheduleSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  dayStatus: {
    type: String,
    enum: ['planned', 'in_progress', 'completed', 'adjusted'],
    default: 'planned'
  },
  timeBlocks: [timeBlockSchema],
  morningRoutine: {
    enabled: { type: Boolean, default: true },
    startTime: { type: String, default: '08:00' },
    duration: { type: Number, default: 30 } // en minutes
  },
  eveningRoutine: {
    enabled: { type: Boolean, default: true },
    startTime: { type: String, default: '21:00' },
    duration: { type: Number, default: 30 } // en minutes
  },
  userMetrics: {
    plannedProductiveTime: { type: Number, default: 0 }, // en minutes
    actualProductiveTime: { type: Number, default: 0 }, // en minutes
    completedTasks: { type: Number, default: 0 },
    plannedTasks: { type: Number, default: 0 },
    energyLevel: { type: Number, min: 1, max: 5 },
    focusScore: { type: Number, min: 0, max: 100 }
  },
  // Intelligence d'optimisation
  optimizationLogs: [{
    timestamp: { type: Date, default: Date.now },
    action: { type: String },
    reason: { type: String },
    previousValue: { type: mongoose.Schema.Types.Mixed },
    newValue: { type: mongoose.Schema.Types.Mixed }
  }]
}, { timestamps: true });

const Schedule = mongoose.model('Schedule', scheduleSchema);

module.exports = Schedule;