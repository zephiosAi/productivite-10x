const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Goal = require('../models/goalModel');
const User = require('../models/userModel');

// Middleware d'authentification
const authenticate = async (req, res, next) => {
  try {
    const token = req.header('Authorization').replace('Bearer ', '');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      throw new Error();
    }

    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    res.status(401).send({ error: 'Veuillez vous authentifier.' });
  }
};

// Créer un objectif SMART
router.post('/', authenticate, async (req, res) => {
  try {
    // Vérifier que les champs obligatoires sont présents
    const { title, specific, timebound } = req.body;
    
    if (!title || !specific || !timebound?.targetDate) {
      return res.status(400).send({ error: 'Informations insuffisantes pour créer un objectif SMART.' });
    }
    
    const goal = new Goal({
      ...req.body,
      user: req.user._id
    });
    
    await goal.save();
    res.status(201).send(goal);
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
});

// Récupérer tous les objectifs de l'utilisateur
router.get('/', authenticate, async (req, res) => {
  try {
    // Filtres optionnels
    const match = { user: req.user._id };
    
    if (req.query.status) {
      match.status = req.query.status;
    }
    
    if (req.query.priority) {
      match.priority = req.query.priority;
    }
    
    // Options de tri
    const sort = {};
    
    if (req.query.sortBy) {
      const parts = req.query.sortBy.split(':');
      sort[parts[0]] = parts[1] === 'desc' ? -1 : 1;
    } else {
      // Tri par défaut: priorité
      sort.priority = 1;
    }
    
    const goals = await Goal.find(match).sort(sort);
    
    res.send(goals);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

// Récupérer un objectif spécifique
router.get('/:id', authenticate, async (req, res) => {
  try {
    const goal = await Goal.findOne({ _id: req.params.id, user: req.user._id });
    
    if (!goal) {
      return res.status(404).send({ error: 'Objectif non trouvé.' });
    }
    
    res.send(goal);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

// Mettre à jour un objectif
router.patch('/:id', authenticate, async (req, res) => {
  const updates = Object.keys(req.body);
  const allowedUpdates = ['title', 'description', 'specific', 'measurable', 'timebound', 'priority', 'progress', 'status', 'tags'];
  const isValidOperation = updates.every(update => allowedUpdates.includes(update));
  
  if (!isValidOperation) {
    return res.status(400).send({ error: 'Mises à jour non valides.' });
  }
  
  try {
    const goal = await Goal.findOne({ _id: req.params.id, user: req.user._id });
    
    if (!goal) {
      return res.status(404).send({ error: 'Objectif non trouvé.' });
    }
    
    updates.forEach(update => {
      if (typeof req.body[update] === 'object' && goal[update]) {
        goal[update] = { ...goal[update].toObject(), ...req.body[update] };
      } else {
        goal[update] = req.body[update];
      }
    });
    
    // Si le statut passe à "completed", ajouter la date de complétion
    if (req.body.status === 'completed' && goal.status !== 'completed') {
      goal.completionDate = new Date();
    }
    
    await goal.save();
    res.send(goal);
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
});

// Supprimer un objectif
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const goal = await Goal.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    
    if (!goal) {
      return res.status(404).send({ error: 'Objectif non trouvé.' });
    }
    
    res.send(goal);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

// Mettre à jour la progression d'un objectif
router.patch('/:id/progress', authenticate, async (req, res) => {
  try {
    const { progress } = req.body;
    
    if (typeof progress !== 'number' || progress < 0 || progress > 100) {
      return res.status(400).send({ error: 'La progression doit être un nombre entre 0 et 100.' });
    }
    
    const goal = await Goal.findOne({ _id: req.params.id, user: req.user._id });
    
    if (!goal) {
      return res.status(404).send({ error: 'Objectif non trouvé.' });
    }
    
    goal.progress = progress;
    
    // Si progression à 100%, marquer comme complet
    if (progress === 100) {
      goal.status = 'completed';
      goal.completionDate = new Date();
    } else if (progress > 0) {
      goal.status = 'in_progress';
    }
    
    await goal.save();
    res.send(goal);
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
});

module.exports = router;