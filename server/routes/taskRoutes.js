const express = require('express');
const router = express.Router();
const Task = require('../models/taskModel');
const authenticate = require('../middleware/auth');

// Créer une tâche
router.post('/', authenticate, async (req, res) => {
  try {
    const { title, goal, estimatedDuration } = req.body;
    if (!title || !goal || !estimatedDuration) {
      return res.status(400).send({ error: 'Titre, objectif et durée estimée requis.' });
    }
    const task = new Task({ ...req.body, user: req.user._id });
    await task.save();
    res.status(201).send(task);
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
});

// Récupérer toutes les tâches
router.get('/', authenticate, async (req, res) => {
  try {
    const match = { user: req.user._id };
    if (req.query.status) match.status = req.query.status;
    if (req.query.goal) match.goal = req.query.goal;

    const sort = {};
    if (req.query.sortBy) {
      const parts = req.query.sortBy.split(':');
      sort[parts[0]] = parts[1] === 'desc' ? -1 : 1;
    } else {
      sort.priority = 1;
    }

    const tasks = await Task.find(match).sort(sort).populate('goal', 'title');
    res.send(tasks);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

// Récupérer une tâche
router.get('/:id', authenticate, async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id })
      .populate('goal', 'title');
    if (!task) return res.status(404).send({ error: 'Tâche non trouvée.' });
    res.send(task);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

// Mettre à jour une tâche
router.patch('/:id', authenticate, async (req, res) => {
  const allowedUpdates = ['title', 'description', 'priority', 'status', 'estimatedDuration',
    'actualDuration', 'scheduledFor', 'startedAt', 'completedAt', 'difficulty',
    'focusRequired', 'tags', 'expectedOutput', 'subtasks'];
  const updates = Object.keys(req.body);
  if (!updates.every(u => allowedUpdates.includes(u))) {
    return res.status(400).send({ error: 'Mises à jour non valides.' });
  }
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).send({ error: 'Tâche non trouvée.' });
    updates.forEach(u => { task[u] = req.body[u]; });
    if (req.body.status === 'completed' && !task.completedAt) {
      task.completedAt = new Date();
    }
    await task.save();
    res.send(task);
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
});

// Supprimer une tâche
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).send({ error: 'Tâche non trouvée.' });
    res.send(task);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

// Ajouter une sous-tâche
router.post('/:id/subtasks', authenticate, async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).send({ error: 'Tâche non trouvée.' });
    task.subtasks.push(req.body);
    await task.save();
    res.status(201).send(task);
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
});

// Mettre à jour une sous-tâche
router.patch('/:id/subtasks/:subtaskId', authenticate, async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).send({ error: 'Tâche non trouvée.' });
    const subtask = task.subtasks.id(req.params.subtaskId);
    if (!subtask) return res.status(404).send({ error: 'Sous-tâche non trouvée.' });
    Object.assign(subtask, req.body);
    if (req.body.status === 'completed' && !subtask.completedAt) {
      subtask.completedAt = new Date();
    }
    await task.save();
    res.send(task);
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
});

// Supprimer une sous-tâche
router.delete('/:id/subtasks/:subtaskId', authenticate, async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).send({ error: 'Tâche non trouvée.' });
    task.subtasks.pull(req.params.subtaskId);
    await task.save();
    res.send(task);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

module.exports = router;
