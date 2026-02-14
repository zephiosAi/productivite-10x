const express = require('express');
const router = express.Router();
const Performance = require('../models/performanceModel');
const authenticate = require('../middleware/auth');

// Récupérer les données de performance
router.get('/', authenticate, async (req, res) => {
  try {
    let perf = await Performance.findOne({ user: req.user._id });
    if (!perf) {
      perf = new Performance({ user: req.user._id });
      await perf.save();
    }
    res.send(perf);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

// Récupérer les métriques journalières sur une plage
router.get('/daily/range', authenticate, async (req, res) => {
  try {
    const { start, end } = req.query;
    const perf = await Performance.findOne({ user: req.user._id });
    if (!perf) return res.send({ dailyMetrics: [] });
    const filtered = perf.dailyMetrics.filter(m => {
      const d = new Date(m.date);
      return d >= new Date(start) && d <= new Date(end);
    });
    res.send({ dailyMetrics: filtered });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

// Ajouter ou mettre à jour les métriques journalières
router.post('/daily', authenticate, async (req, res) => {
  try {
    let perf = await Performance.findOne({ user: req.user._id });
    if (!perf) {
      perf = new Performance({ user: req.user._id });
    }
    const { date } = req.body;
    const existingIndex = perf.dailyMetrics.findIndex(
      m => new Date(m.date).toDateString() === new Date(date).toDateString()
    );
    if (existingIndex >= 0) {
      Object.assign(perf.dailyMetrics[existingIndex], req.body);
    } else {
      perf.dailyMetrics.push(req.body);
    }
    await perf.save();
    res.send(perf);
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
});

// Mettre à jour les métriques hebdomadaires
router.patch('/weekly', authenticate, async (req, res) => {
  try {
    let perf = await Performance.findOne({ user: req.user._id });
    if (!perf) return res.status(404).send({ error: 'Données de performance non trouvées.' });
    Object.assign(perf.weeklyMetrics, req.body);
    await perf.save();
    res.send(perf);
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
});

// Mettre à jour les métriques mensuelles
router.patch('/monthly', authenticate, async (req, res) => {
  try {
    let perf = await Performance.findOne({ user: req.user._id });
    if (!perf) return res.status(404).send({ error: 'Données de performance non trouvées.' });
    Object.assign(perf.monthlyMetrics, req.body);
    await perf.save();
    res.send(perf);
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
});

// Mettre à jour les tendances de performance
router.patch('/trends', authenticate, async (req, res) => {
  try {
    let perf = await Performance.findOne({ user: req.user._id });
    if (!perf) return res.status(404).send({ error: 'Données de performance non trouvées.' });
    Object.assign(perf.performanceTrends, req.body);
    await perf.save();
    res.send(perf);
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
});

// Ajouter un insight
router.post('/insights', authenticate, async (req, res) => {
  try {
    let perf = await Performance.findOne({ user: req.user._id });
    if (!perf) return res.status(404).send({ error: 'Données de performance non trouvées.' });
    perf.insights.push(req.body);
    await perf.save();
    res.send(perf);
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
});

module.exports = router;
