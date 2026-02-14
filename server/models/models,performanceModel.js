const mongoose = require('mongoose');

const dailyMetricSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true
  },
  plannedTasks: {
    type: Number,
    default: 0
  },
  completedTasks: {
    type: Number,
    default: 0
  },
  plannedDuration: {
    type: Number, // en minutes
    default: 0
  },
  actualDuration: {
    type: Number, // en minutes
    default: 0
  },
  focusScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  disciplineScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  energyLevel: {
    morning: { type: Number, min: 1, max: 5 },
    afternoon: { type: Number, min: 1, max: 5 },
    evening: { type: Number, min: 1, max: 5 }
  },
  distractions: {
    count: { type: Number, default: 0 },
    duration: { type: Number, default: 0 } // en minutes
  },
  goalProgress: [{
    goal: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Goal'
    },
    progressIncrement: { type: Number, default: 0 } // pourcentage
  }]
});

const performanceSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  dailyMetrics: [dailyMetricSchema],
  weeklyMetrics: {
    startDate: { type: Date },
    endDate: { type: Date },
    averageDailyScore: { type: Number },
    tasksCompleted: { type: Number, default: 0 },
    disciplineScore: { type: Number, min: 0, max: 100, default: 0 },
    productiveHours: { type: Number, default: 0 }, // en heures
    weekNumber: { type: Number }
  },
  monthlyMetrics: {
    month: { type: Number },
    year: { type: Number },
    averageWeeklyScore: { type: Number },
    goalsCompleted: { type: Number, default: 0 },
    topPerformanceDay: { type: Date }
  },
  // Indices d'analyse avancée
  performanceTrends: {
    mostProductiveDay: { type: String }, // jour de la semaine
    mostProductiveTime: { type: String }, // heure de la journée
    improvementRate: { type: Number }, // pourcentage
    consistencyScore: { type: Number, min: 0, max: 100 }
  },
  insights: [{
    date: { type: Date, default: Date.now },
    type: { type: String, enum: ['strength', 'weakness', 'opportunity'] },
    description: { type: String },
    suggestedAction: { type: String }
  }]
}, { timestamps: true });

const Performance = mongoose.model('Performance', performanceSchema);

module.exports = Performance;