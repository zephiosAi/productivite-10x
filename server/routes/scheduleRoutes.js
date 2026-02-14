const express = require('express');
const router = express.Router();
const Schedule = require('../models/scheduleModel');
const authenticate = require('../middleware/auth');

// Récupérer les plannings sur une plage de dates
router.get('/range', authenticate, async (req, res) => {
  try {
    const { start, end } = req.query;
    if (!start || !end) {
      return res.status(400).send({ error: 'Dates de début et fin requises.' });
    }
    const schedules = await Schedule.find({
      user: req.user._id,
      date: { $gte: new Date(start), $lte: new Date(end) }
    }).sort({ date: 1 });
    res.send(schedules);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

// Récupérer le planning d'une date
router.get('/date/:date', authenticate, async (req, res) => {
  try {
    const dateStart = new Date(req.params.date);
    dateStart.setHours(0, 0, 0, 0);
    const dateEnd = new Date(req.params.date);
    dateEnd.setHours(23, 59, 59, 999);

    let schedule = await Schedule.findOne({
      user: req.user._id,
      date: { $gte: dateStart, $lte: dateEnd }
    }).populate('timeBlocks.task', 'title status');

    if (!schedule) {
      schedule = new Schedule({ user: req.user._id, date: dateStart });
      await schedule.save();
    }
    res.send(schedule);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

// Créer un planning
router.post('/', authenticate, async (req, res) => {
  try {
    const schedule = new Schedule({ ...req.body, user: req.user._id });
    await schedule.save();
    res.status(201).send(schedule);
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
});

// Mettre à jour un planning
router.patch('/:id', authenticate, async (req, res) => {
  try {
    const schedule = await Schedule.findOne({ _id: req.params.id, user: req.user._id });
    if (!schedule) return res.status(404).send({ error: 'Planning non trouvé.' });
    const allowedUpdates = ['dayStatus', 'morningRoutine', 'eveningRoutine', 'userMetrics'];
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) schedule[key] = req.body[key];
    });
    await schedule.save();
    res.send(schedule);
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
});

// Ajouter un bloc horaire
router.post('/:id/timeblocks', authenticate, async (req, res) => {
  try {
    const schedule = await Schedule.findOne({ _id: req.params.id, user: req.user._id });
    if (!schedule) return res.status(404).send({ error: 'Planning non trouvé.' });
    schedule.timeBlocks.push(req.body);
    await schedule.save();
    res.send(schedule);
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
});

// Mettre à jour un bloc horaire
router.patch('/:id/timeblocks/:blockId', authenticate, async (req, res) => {
  try {
    const schedule = await Schedule.findOne({ _id: req.params.id, user: req.user._id });
    if (!schedule) return res.status(404).send({ error: 'Planning non trouvé.' });
    const block = schedule.timeBlocks.id(req.params.blockId);
    if (!block) return res.status(404).send({ error: 'Bloc horaire non trouvé.' });
    Object.assign(block, req.body);
    await schedule.save();
    res.send(schedule);
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
});

// Supprimer un bloc horaire
router.delete('/:id/timeblocks/:blockId', authenticate, async (req, res) => {
  try {
    const schedule = await Schedule.findOne({ _id: req.params.id, user: req.user._id });
    if (!schedule) return res.status(404).send({ error: 'Planning non trouvé.' });
    schedule.timeBlocks.pull(req.params.blockId);
    await schedule.save();
    res.send(schedule);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

module.exports = router;
