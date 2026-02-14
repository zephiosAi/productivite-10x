const mongoose = require('mongoose');

const subTaskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  estimatedDuration: {
    type: Number, // en minutes
    required: true
  },
  actualDuration: {
    type: Number // en minutes
  },
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'completed'],
    default: 'pending'
  },
  priority: {
    type: Number,
    min: 1,
    max: 5,
    default: 3
  },
  startedAt: {
    type: Date
  },
  completedAt: {
    type: Date
  },
  // Actions concrètes (micro-tâches)
  microActions: [{
    title: { type: String, required: true },
    completed: { type: Boolean, default: false },
    estimatedDuration: { type: Number }, // en minutes
    instructions: { type: String }
  }]
});

const taskSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  goal: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Goal',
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
  subtasks: [subTaskSchema],
  expectedOutput: {
    type: String,
    trim: true
  },
  priority: {
    type: Number,
    min: 1,
    max: 5,
    default: 3
  },
  estimatedDuration: {
    type: Number, // en minutes
    required: true
  },
  actualDuration: {
    type: Number // en minutes
  },
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'completed'],
    default: 'pending'
  },
  scheduledFor: {
    type: Date
  },
  startedAt: {
    type: Date
  },
  completedAt: {
    type: Date
  },
  difficulty: {
    type: Number,
    min: 1,
    max: 5,
    default: 3
  },
  focusRequired: {
    type: Number,
    min: 1,
    max: 5,
    default: 3
  },
  tags: [{
    type: String,
    trim: true
  }],
  dependencies: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task'
  }]
}, { timestamps: true });

const Task = mongoose.model('Task', taskSchema);

module.exports = Task;