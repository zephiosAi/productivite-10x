import { useState, useEffect } from 'react';
import type { Goal } from '../../types';
import styles from './GoalsPage.module.css';

interface Props {
  goal?: Goal | null;
  onSubmit: (data: Partial<Goal>) => void;
  onClose: () => void;
}

export function GoalForm({ goal, onSubmit, onClose }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [specific, setSpecific] = useState('');
  const [metrics, setMetrics] = useState('');
  const [targetValue, setTargetValue] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [priority, setPriority] = useState(3);
  const [tags, setTags] = useState('');

  useEffect(() => {
    if (goal) {
      setTitle(goal.title);
      setDescription(goal.description || '');
      setSpecific(goal.specific);
      setMetrics(goal.measurable?.metrics?.join(', ') || '');
      setTargetValue(goal.measurable?.targetValue?.toString() || '');
      setTargetDate(goal.timebound?.targetDate?.split('T')[0] || '');
      setPriority(goal.priority);
      setTags(goal.tags?.join(', ') || '');
    }
  }, [goal]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      title,
      description: description || undefined,
      specific,
      measurable: {
        metrics: metrics.split(',').map(m => m.trim()).filter(Boolean),
        targetValue: targetValue ? parseInt(targetValue) : undefined,
        currentValue: goal?.measurable?.currentValue || 0,
      },
      timebound: {
        startDate: goal?.timebound?.startDate || new Date().toISOString(),
        targetDate: new Date(targetDate).toISOString(),
      },
      priority,
      tags: tags.split(',').map(t => t.trim()).filter(Boolean),
    });
  };

  return (
    <div className={styles.modal} onClick={onClose}>
      <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
        <h2>{goal ? 'Modifier l\'objectif' : 'Nouvel objectif SMART'}</h2>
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
            <label>Sp&eacute;cifique (S) *</label>
            <textarea value={specific} onChange={e => setSpecific(e.target.value)} required rows={2}
              placeholder="D\u00e9crivez pr\u00e9cis\u00e9ment ce que vous voulez accomplir" />
          </div>
          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label>M&eacute;triques (M)</label>
              <input value={metrics} onChange={e => setMetrics(e.target.value)}
                placeholder="m\u00e9trique1, m\u00e9trique2" />
            </div>
            <div className={styles.field}>
              <label>Valeur cible</label>
              <input type="number" value={targetValue} onChange={e => setTargetValue(e.target.value)} />
            </div>
          </div>
          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label>Date cible (T) *</label>
              <input type="date" value={targetDate} onChange={e => setTargetDate(e.target.value)} required />
            </div>
            <div className={styles.field}>
              <label>Priorit&eacute;</label>
              <select value={priority} onChange={e => setPriority(parseInt(e.target.value))}>
                {[1, 2, 3, 4, 5].map(n => (
                  <option key={n} value={n}>{n} - {['Tr\u00e8s basse', 'Basse', 'Moyenne', 'Haute', 'Critique'][n - 1]}</option>
                ))}
              </select>
            </div>
          </div>
          <div className={styles.field}>
            <label>Tags</label>
            <input value={tags} onChange={e => setTags(e.target.value)} placeholder="tag1, tag2, tag3" />
          </div>
          <div className={styles.formActions}>
            <button type="button" onClick={onClose} className={styles.cancelBtn}>Annuler</button>
            <button type="submit" className={styles.submitBtn}>
              {goal ? 'Mettre \u00e0 jour' : 'Cr\u00e9er'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
