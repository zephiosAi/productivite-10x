const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  profile: {
    energyLevel: { type: Number, default: 3, min: 1, max: 5 },
    productiveHours: {
      start: { type: String, default: '08:00' },
      end: { type: String, default: '18:00' }
    },
    focusMetrics: {
      averageFocusTime: { type: Number, default: 25 }, // en minutes
      disciplineScore: { type: Number, default: 0 },
      completionRate: { type: Number, default: 0 }
    },
    preferences: {
      notificationType: { type: String, enum: ['soft', 'medium', 'extreme'], default: 'medium' },
      blockingMode: { type: Boolean, default: true },
      dailyChallenges: { type: Boolean, default: true }
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// Pré-save hook pour hasher le mot de passe
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Méthode pour comparer les mots de passe
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);

module.exports = User;