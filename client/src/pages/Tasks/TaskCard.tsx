import { useState } from 'react';
import type { Task } from '../../types';
import { SubtaskList } from './SubtaskList';
import styles from './TasksPage.module.css';

interface Props {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: string) => void;
  onUpdate: () => void;
}

const statusLabels: Record<string, string> = {
  pending: 'En attente',
  in_progress: 'En cours',
  completed: 'Termin\u00e9e',
};

const statusNext: Record<string, string> = {
  pending: 'in_progress',
  in_progress: 'completed',
  completed: 'pending',
};

export function TaskCard({ task, onEdit, onDelete, onStatusChange, onUpdate }: Props) {
  const [expanded, setExpanded] = useState(false);
  const goalTitle = typeof task.goal === 'object' ? task.goal.title : '';

  return (
    <div className={styles.taskCard}>
      <div className={styles.taskMain} onClick={() => setExpanded(!expanded)}>
        <button
          onClick={e => { e.stopPropagation(); onStatusChange(task._id, statusNext[task.status]); }}
          className={`${styles.statusBtn} ${styles[`status_${task.status}`]}`}
        >
          {statusLabels[task.status]}
        </button>
        <div className={styles.taskInfo}>
          <h3 className={styles.taskTitle}>{task.title}</h3>
          {goalTitle && <span className={styles.taskGoal}>{goalTitle}</span>}
        </div>
        <div className={styles.taskMeta}>
          <span className={`${styles.priorityDot} ${styles[`priority_${task.priority}`]}`} />
          <span className={styles.taskDuration}>{task.estimatedDuration}min</span>
          <span className={styles.difficulty}>D{task.difficulty}</span>
          <span className={styles.expandIcon}>{expanded ? '\u25B2' : '\u25BC'}</span>
        </div>
      </div>

      {expanded && (
        <div className={styles.taskExpanded}>
          {task.description && (
            <p className={styles.taskDescription}>{task.description}</p>
          )}

          <div className={styles.taskDetails}>
            <span>Focus requis: {'\u2B24'.repeat(task.focusRequired)}</span>
            {task.scheduledFor && (
              <span>Planifi\u00e9e: {new Date(task.scheduledFor).toLocaleDateString('fr-FR')}</span>
            )}
          </div>

          {task.tags.length > 0 && (
            <div className={styles.taskTags}>
              {task.tags.map((tag, i) => (
                <span key={i} className={styles.tag}>{tag}</span>
              ))}
            </div>
          )}

          <SubtaskList taskId={task._id} subtasks={task.subtasks} onUpdate={onUpdate} />

          <div className={styles.taskActions}>
            <button onClick={() => onEdit(task)} className={styles.editBtn}>Modifier</button>
            <button onClick={() => onDelete(task._id)} className={styles.deleteBtn}>Supprimer</button>
          </div>
        </div>
      )}
    </div>
  );
}
