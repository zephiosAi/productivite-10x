import { useState, useEffect } from 'react';
import { api } from '../../services/api';
import type { Schedule, TimeBlock } from '../../types';
import { TimeBlockComponent } from './TimeBlockComponent';
import { TimeBlockForm } from './TimeBlockForm';
import styles from './SchedulePage.module.css';

export function SchedulePage() {
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showForm, setShowForm] = useState(false);
  const [editBlock, setEditBlock] = useState<TimeBlock | null>(null);

  const fetchSchedule = async () => {
    try {
      const data = await api.getScheduleByDate(selectedDate);
      setSchedule(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchSchedule();
  }, [selectedDate]);

  const handleAddBlock = async (data: Partial<TimeBlock>) => {
    if (!schedule) return;
    await api.addTimeBlock(schedule._id, data);
    setShowForm(false);
    fetchSchedule();
  };

  const handleUpdateBlock = async (data: Partial<TimeBlock>) => {
    if (!schedule || !editBlock?._id) return;
    await api.updateTimeBlock(schedule._id, editBlock._id, data);
    setEditBlock(null);
    fetchSchedule();
  };

  const handleToggleBlock = async (blockId: string, completed: boolean) => {
    if (!schedule) return;
    await api.updateTimeBlock(schedule._id, blockId, { completed });
    fetchSchedule();
  };

  const handleDeleteBlock = async (blockId: string) => {
    if (!schedule) return;
    await api.deleteTimeBlock(schedule._id, blockId);
    fetchSchedule();
  };

  const sortedBlocks = [...(schedule?.timeBlocks || [])].sort(
    (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  );

  const completedCount = sortedBlocks.filter(b => b.completed).length;
  const metrics = schedule?.userMetrics;

  if (loading) return <div className="loading">Chargement...</div>;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1>Planning</h1>
        <div className={styles.dateNav}>
          <button
            onClick={() => {
              const d = new Date(selectedDate);
              d.setDate(d.getDate() - 1);
              setSelectedDate(d.toISOString().split('T')[0]);
            }}
            className={styles.navBtn}
          >
            &larr;
          </button>
          <input
            type="date"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
            className={styles.dateInput}
          />
          <button
            onClick={() => {
              const d = new Date(selectedDate);
              d.setDate(d.getDate() + 1);
              setSelectedDate(d.toISOString().split('T')[0]);
            }}
            className={styles.navBtn}
          >
            &rarr;
          </button>
        </div>
        <button onClick={() => setShowForm(true)} className={styles.addBtn}>
          + Ajouter un bloc
        </button>
      </div>

      <div className={styles.metricsBar}>
        <div className={styles.metric}>
          <span className={styles.metricValue}>{sortedBlocks.length}</span>
          <span className={styles.metricLabel}>Blocs</span>
        </div>
        <div className={styles.metric}>
          <span className={styles.metricValue}>{completedCount}/{sortedBlocks.length}</span>
          <span className={styles.metricLabel}>Compl&eacute;t&eacute;s</span>
        </div>
        <div className={styles.metric}>
          <span className={styles.metricValue}>{metrics?.plannedProductiveTime || 0}min</span>
          <span className={styles.metricLabel}>Temps planifi&eacute;</span>
        </div>
        <div className={styles.metric}>
          <span className={styles.metricValue}>{metrics?.focusScore || 0}%</span>
          <span className={styles.metricLabel}>Focus</span>
        </div>
      </div>

      {sortedBlocks.length === 0 ? (
        <div className={styles.emptyState}>
          <p>Aucun bloc horaire pour cette journ&eacute;e.</p>
          <p>Planifiez votre journ&eacute;e en ajoutant des blocs !</p>
        </div>
      ) : (
        <div className={styles.timeline}>
          {sortedBlocks.map((block, i) => (
            <TimeBlockComponent
              key={block._id || i}
              block={block}
              onToggle={handleToggleBlock}
              onEdit={b => setEditBlock(b)}
              onDelete={handleDeleteBlock}
            />
          ))}
        </div>
      )}

      {(showForm || editBlock) && (
        <TimeBlockForm
          block={editBlock}
          selectedDate={selectedDate}
          onSubmit={editBlock ? handleUpdateBlock : handleAddBlock}
          onClose={() => { setShowForm(false); setEditBlock(null); }}
        />
      )}
    </div>
  );
}
