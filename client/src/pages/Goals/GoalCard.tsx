import type { Goal } from '../../types';
import styles from './GoalsPage.module.css';

interface Props {
  goal: Goal;
  onEdit: (goal: Goal) => void;
  onDelete: (id: string) => void;
  onProgressChange: (id: string, progress: number) => void;
}

const statusLabels: Record<string, string> = {
  not_started: 'Non commenc\u00e9',
  in_progress: 'En cours',
  completed: 'Termin\u00e9',
  on_hold: 'En pause',
};

export function GoalCard({ goal, onEdit, onDelete, onProgressChange }: Props) {
  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <h3 className={styles.cardTitle}>{goal.title}</h3>
        <span className={`${styles.badge} ${styles[`badge_${goal.status}`]}`}>
          {statusLabels[goal.status]}
        </span>
      </div>

      <p className={styles.cardSpecific}>{goal.specific}</p>

      <div className={styles.cardMeta}>
        <span className={styles.priority}>
          {'\u2605'.repeat(goal.priority)}{'\u2606'.repeat(5 - goal.priority)}
        </span>
        {goal.timebound?.targetDate && (
          <span className={styles.date}>
            Objectif: {new Date(goal.timebound.targetDate).toLocaleDateString('fr-FR')}
          </span>
        )}
      </div>

      <div className={styles.progressSection}>
        <div className={styles.progressHeader}>
          <span>Progression</span>
          <span className={styles.progressValue}>{goal.progress}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={goal.progress}
          onChange={e => onProgressChange(goal._id, parseInt(e.target.value))}
          className={styles.progressSlider}
        />
      </div>

      {goal.tags.length > 0 && (
        <div className={styles.tags}>
          {goal.tags.map((tag, i) => (
            <span key={i} className={styles.tag}>{tag}</span>
          ))}
        </div>
      )}

      <div className={styles.cardActions}>
        <button onClick={() => onEdit(goal)} className={styles.editBtn}>Modifier</button>
        <button onClick={() => onDelete(goal._id)} className={styles.deleteBtn}>Supprimer</button>
      </div>
    </div>
  );
}
