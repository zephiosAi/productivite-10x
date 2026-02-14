import { useState, useEffect } from 'react';
import type { TimeBlock } from '../../types';
import styles from './SchedulePage.module.css';

interface Props {
  block?: TimeBlock | null;
  selectedDate: string;
  onSubmit: (data: Partial<TimeBlock>) => void;
  onClose: () => void;
}

export function TimeBlockForm({ block, selectedDate, onSubmit, onClose }: Props) {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<TimeBlock['type']>('focus');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [description, setDescription] = useState('');
  const [energyRequirement, setEnergyRequirement] = useState(3);

  useEffect(() => {
    if (block) {
      setTitle(block.title);
      setType(block.type);
      setStartTime(new Date(block.startTime).toTimeString().slice(0, 5));
      setEndTime(new Date(block.endTime).toTimeString().slice(0, 5));
      setDescription(block.description || '');
      setEnergyRequirement(block.energyRequirement);
    }
  }, [block]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      title,
      type,
      startTime: new Date(`${selectedDate}T${startTime}`).toISOString(),
      endTime: new Date(`${selectedDate}T${endTime}`).toISOString(),
      description: description || undefined,
      energyRequirement,
      completed: block?.completed || false,
    });
  };

  return (
    <div className={styles.modal} onClick={onClose}>
      <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
        <h2>{block ? 'Modifier le bloc' : 'Nouveau bloc horaire'}</h2>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label>Titre *</label>
            <input value={title} onChange={e => setTitle(e.target.value)} required />
          </div>
          <div className={styles.field}>
            <label>Type</label>
            <select value={type} onChange={e => setType(e.target.value as TimeBlock['type'])}>
              <option value="focus">Focus</option>
              <option value="break">Pause</option>
              <option value="routine">Routine</option>
              <option value="meeting">R&eacute;union</option>
              <option value="learning">Apprentissage</option>
              <option value="exercise">Exercice</option>
            </select>
          </div>
          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label>D&eacute;but *</label>
              <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} required />
            </div>
            <div className={styles.field}>
              <label>Fin *</label>
              <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} required />
            </div>
          </div>
          <div className={styles.field}>
            <label>&Eacute;nergie requise</label>
            <select value={energyRequirement} onChange={e => setEnergyRequirement(parseInt(e.target.value))}>
              {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div className={styles.field}>
            <label>Description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} rows={2} />
          </div>
          <div className={styles.formActions}>
            <button type="button" onClick={onClose} className={styles.cancelBtn}>Annuler</button>
            <button type="submit" className={styles.submitBtn}>{block ? 'Mettre \u00e0 jour' : 'Cr\u00e9er'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
