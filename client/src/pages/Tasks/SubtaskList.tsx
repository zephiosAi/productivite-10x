import { useState } from 'react';
import { api } from '../../services/api';
import type { SubTask } from '../../types';
import styles from './TasksPage.module.css';

interface Props {
  taskId: string;
  subtasks: SubTask[];
  onUpdate: () => void;
}

export function SubtaskList({ taskId, subtasks, onUpdate }: Props) {
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState('');
  const [priority, setPriority] = useState(3);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.addSubtask(taskId, {
      title,
      estimatedDuration: parseInt(duration),
      priority,
      microActions: [],
    });
    setTitle('');
    setDuration('');
    setPriority(3);
    setShowAdd(false);
    onUpdate();
  };

  const toggleStatus = async (subtask: SubTask) => {
    if (!subtask._id) return;
    const newStatus = subtask.status === 'completed' ? 'pending' : 'completed';
    await api.updateSubtask(taskId, subtask._id, { status: newStatus });
    onUpdate();
  };

  const handleDelete = async (subtaskId: string) => {
    await api.deleteSubtask(taskId, subtaskId);
    onUpdate();
  };

  return (
    <div className={styles.subtaskList}>
      <div className={styles.subtaskHeader}>
        <span className={styles.subtaskLabel}>Sous-t&acirc;ches ({subtasks.length})</span>
        <button onClick={() => setShowAdd(!showAdd)} className={styles.addSubtaskBtn}>
          {showAdd ? 'Annuler' : '+ Ajouter'}
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className={styles.subtaskForm}>
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Titre de la sous-t\u00e2che"
            required
          />
          <input
            type="number"
            value={duration}
            onChange={e => setDuration(e.target.value)}
            placeholder="Dur\u00e9e (min)"
            required
            style={{ width: '100px' }}
          />
          <select value={priority} onChange={e => setPriority(parseInt(e.target.value))}>
            {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>P{n}</option>)}
          </select>
          <button type="submit" className={styles.submitBtn}>OK</button>
        </form>
      )}

      {subtasks.map(st => (
        <div key={st._id} className={`${styles.subtaskItem} ${st.status === 'completed' ? styles.completed : ''}`}>
          <button
            onClick={() => toggleStatus(st)}
            className={`${styles.checkbox} ${st.status === 'completed' ? styles.checked : ''}`}
          >
            {st.status === 'completed' ? '\u2713' : ''}
          </button>
          <span className={styles.subtaskTitle}>{st.title}</span>
          <span className={styles.subtaskDuration}>{st.estimatedDuration}min</span>
          <button onClick={() => st._id && handleDelete(st._id)} className={styles.deleteSmall}>
            &times;
          </button>
        </div>
      ))}
    </div>
  );
}
