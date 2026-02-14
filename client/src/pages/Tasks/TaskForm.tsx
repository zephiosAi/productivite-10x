import { useState, useEffect } from 'react';
import type { Task, Goal } from '../../types';
import styles from './TasksPage.module.css';

interface Props {
  task?: Task | null;
  goals: Goal[];
  onSubmit: (data: Partial<Task>) => void;
  onClose: () => void;
}

export function TaskForm({ task, goals, onSubmit, onClose }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [goalId, setGoalId] = useState('');
  const [estimatedDuration, setEstimatedDuration] = useState('');
  const [priority, setPriority] = useState(3);
  const [difficulty, setDifficulty] = useState(3);
  const [focusRequired, setFocusRequired] = useState(3);
  const [scheduledFor, setScheduledFor] = useState('');
  const [tags, setTags] = useState('');

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description || '');
      setGoalId(typeof task.goal === 'object' ? task.goal._id : task.goal);
      setEstimatedDuration(task.estimatedDuration.toString());
      setPriority(task.priority);
      setDifficulty(task.difficulty);
      setFocusRequired(task.focusRequired);
      setScheduledFor(task.scheduledFor?.split('T')[0] || '');
      setTags(task.tags?.join(', ') || '');
    }
  }, [task]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      title,
      description: description || undefined,
      goal: goalId,
      estimatedDuration: parseInt(estimatedDuration),
      priority,
      difficulty,
      focusRequired,
      scheduledFor: scheduledFor ? new Date(scheduledFor).toISOString() : undefined,
      tags: tags.split(',').map(t => t.trim()).filter(Boolean),
    });
  };

  return (
    <div className={styles.modal} onClick={onClose}>
      <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
        <h2>{task ? 'Modifier la t\u00e2che' : 'Nouvelle t\u00e2che'}</h2>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label>Titre *</label>
            <input value={title} onChange={e => setTitle(e.target.value)} required />
          </div>
          <div className={styles.field}>
            <label>Description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} rows={2} />
          </div>
          <div className={styles.field}>
            <label>Objectif li&eacute; *</label>
            <select value={goalId} onChange={e => setGoalId(e.target.value)} required>
              <option value="">S&eacute;lectionner un objectif</option>
              {goals.map(g => (
                <option key={g._id} value={g._id}>{g.title}</option>
              ))}
            </select>
          </div>
          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label>Dur&eacute;e estim&eacute;e (min) *</label>
              <input type="number" value={estimatedDuration} onChange={e => setEstimatedDuration(e.target.value)} required min="1" />
            </div>
            <div className={styles.field}>
              <label>Priorit&eacute;</label>
              <select value={priority} onChange={e => setPriority(parseInt(e.target.value))}>
                {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
          </div>
          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label>Difficult&eacute;</label>
              <select value={difficulty} onChange={e => setDifficulty(parseInt(e.target.value))}>
                {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <div className={styles.field}>
              <label>Focus requis</label>
              <select value={focusRequired} onChange={e => setFocusRequired(parseInt(e.target.value))}>
                {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
          </div>
          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label>Date planifi&eacute;e</label>
              <input type="date" value={scheduledFor} onChange={e => setScheduledFor(e.target.value)} />
            </div>
            <div className={styles.field}>
              <label>Tags</label>
              <input value={tags} onChange={e => setTags(e.target.value)} placeholder="tag1, tag2" />
            </div>
          </div>
          <div className={styles.formActions}>
            <button type="button" onClick={onClose} className={styles.cancelBtn}>Annuler</button>
            <button type="submit" className={styles.submitFormBtn}>{task ? 'Mettre \u00e0 jour' : 'Cr\u00e9er'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
