const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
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

// Inscription
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    // Vérifier si l'utilisateur existe déjà
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).send({ error: 'Cet email est déjà utilisé.' });
    }
    
    // Créer un nouvel utilisateur
    const user = new User({ name, email, password });
    await user.save();
    
    // Générer un token JWT
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });
    
    res.status(201).send({ user, token });
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
});

// Connexion
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Trouver l'utilisateur
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).send({ error: 'Identifiants incorrects.' });
    }
    
    // Vérifier le mot de passe
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(400).send({ error: 'Identifiants incorrects.' });
    }
    
    // Générer un token JWT
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });
    
    res.send({ user, token });
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
});

// Récupérer profil utilisateur
router.get('/profile', authenticate, async (req, res) => {
  res.send(req.user);
});

// Mettre à jour profil utilisateur
router.patch('/profile', authenticate, async (req, res) => {
  const updates = Object.keys(req.body);
  const allowedUpdates = ['name', 'profile'];
  const isValidOperation = updates.every(update => allowedUpdates.includes(update));
  
  if (!isValidOperation) {
    return res.status(400).send({ error: 'Mises à jour non valides.' });
  }
  
  try {
    updates.forEach(update => req.user[update] = req.body[update]);
    await req.user.save();
    res.send(req.user);
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
});

// Mettre à jour les préférences utilisateur
router.patch('/profile/preferences', authenticate, async (req, res) => {
  try {
    req.user.profile.preferences = {
      ...req.user.profile.preferences,
      ...req.body
    };
    
    await req.user.save();
    res.send(req.user.profile.preferences);
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
});

// Mettre à jour les métriques de focus
router.patch('/profile/focus-metrics', authenticate, async (req, res) => {
  try {
    req.user.profile.focusMetrics = {
      ...req.user.profile.focusMetrics,
      ...req.body
    };
    
    await req.user.save();
    res.send(req.user.profile.focusMetrics);
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
});

// Déconnexion
router.post('/logout', authenticate, async (req, res) => {
  try {
    res.send({ message: 'Déconnexion réussie' });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

module.exports = router;