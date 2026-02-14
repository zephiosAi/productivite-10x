import type { TimeBlock } from '../../types';
import styles from './SchedulePage.module.css';

interface Props {
  block: TimeBlock;
  onToggle: (blockId: string, completed: boolean) => void;
  onEdit: (block: TimeBlock) => void;
  onDelete: (blockId: string) => void;
}

const typeLabels: Record<string, string> = {
  focus: 'Focus',
  break: 'Pause',
  routine: 'Routine',
  meeting: 'R\u00e9union',
  learning: 'Apprentissage',
  exercise: 'Exercice',
};

export function TimeBlockComponent({ block, onToggle, onEdit, onDelete }: Props) {
  const startTime = new Date(block.startTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  const endTime = new Date(block.endTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className={`${styles.block} ${styles[`block_${block.type}`]} ${block.completed ? styles.blockCompleted : ''}`}>
      <button
        className={`${styles.blockCheck} ${block.completed ? styles.blockChecked : ''}`}
        onClick={() => block._id && onToggle(block._id, !block.completed)}
      >
        {block.completed ? '\u2713' : ''}
      </button>
      <div className={styles.blockTime}>
        <span>{startTime}</span>
        <span className={styles.blockTimeSep}>-</span>
        <span>{endTime}</span>
      </div>
      <div className={styles.blockInfo}>
        <span className={styles.blockTitle}>{block.title}</span>
        {block.description && <span className={styles.blockDesc}>{block.description}</span>}
      </div>
      <span className={`${styles.blockType} ${styles[`type_${block.type}`]}`}>
        {typeLabels[block.type]}
      </span>
      <span className={styles.blockEnergy}>E{block.energyRequirement}</span>
      <div className={styles.blockActions}>
        <button onClick={() => onEdit(block)} className={styles.blockEditBtn}>Mod.</button>
        <button onClick={() => block._id && onDelete(block._id)} className={styles.blockDeleteBtn}>&times;</button>
      </div>
    </div>
  );
}
