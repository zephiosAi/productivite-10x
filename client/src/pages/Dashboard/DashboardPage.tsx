import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';
import type { Goal, Task, Schedule } from '../../types';
import styles from './DashboardPage.module.css';

export function DashboardPage() {
  const { user } = useAuth();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    Promise.all([
      api.getGoals().catch(() => []),
      api.getTasks().catch(() => []),
      api.getScheduleByDate(today).catch(() => null),
    ]).then(([g, t, s]) => {
      setGoals(g);
      setTasks(t);
      setSchedule(s);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Chargement...</div>;

  const activeGoals = goals.filter(g => g.status !== 'completed');
  const todayTasks = tasks.filter(t => {
    if (!t.scheduledFor) return false;
    return new Date(t.scheduledFor).toDateString() === new Date().toDateString();
  });
  const pendingTasks = tasks.filter(t => t.status !== 'completed').slice(0, 5);
  const todayBlocks = schedule?.timeBlocks || [];
  const focusScore = schedule?.userMetrics?.focusScore ?? 0;
  const completionRate = user?.profile?.focusMetrics?.completionRate ?? 0;

  const today = new Date();
  const dateStr = today.toLocaleDateString('fr-FR', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  return (
    <div className={styles.dashboard}>
      <div className={styles.welcome}>
        <h1>Bonjour, {user?.name}</h1>
        <p>{dateStr}</p>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statValue}>{activeGoals.length}</div>
          <div className={styles.statLabel}>Objectifs actifs</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statValue}>{todayTasks.length}</div>
          <div className={styles.statLabel}>T&acirc;ches aujourd'hui</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statValue}>{focusScore}%</div>
          <div className={styles.statLabel}>Score focus</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statValue}>{completionRate}%</div>
          <div className={styles.statLabel}>Taux de compl&eacute;tion</div>
        </div>
      </div>

      <div className={styles.sections}>
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2>Planning du jour</h2>
            <Link to="/schedule" className={styles.seeAll}>Voir tout</Link>
          </div>
          {todayBlocks.length === 0 ? (
            <p className={styles.empty}>Aucun bloc planifi&eacute; pour aujourd'hui</p>
          ) : (
            <div className={styles.blockList}>
              {todayBlocks.slice(0, 5).map((block, i) => (
                <div key={i} className={`${styles.block} ${styles[`block_${block.type}`]}`}>
                  <span className={styles.blockTime}>
                    {new Date(block.startTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span className={styles.blockTitle}>{block.title}</span>
                  <span className={styles.blockType}>{block.type}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2>Objectifs r&eacute;cents</h2>
            <Link to="/goals" className={styles.seeAll}>Voir tout</Link>
          </div>
          {activeGoals.length === 0 ? (
            <p className={styles.empty}>Aucun objectif actif</p>
          ) : (
            <div className={styles.goalList}>
              {activeGoals.slice(0, 3).map(goal => (
                <div key={goal._id} className={styles.goalItem}>
                  <div className={styles.goalInfo}>
                    <span className={styles.goalTitle}>{goal.title}</span>
                    <span className={styles.goalStatus}>{goal.status.replace('_', ' ')}</span>
                  </div>
                  <div className={styles.progressBar}>
                    <div
                      className={styles.progressFill}
                      style={{ width: `${goal.progress}%` }}
                    />
                  </div>
                  <span className={styles.progressText}>{goal.progress}%</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2>T&acirc;ches &agrave; venir</h2>
            <Link to="/tasks" className={styles.seeAll}>Voir tout</Link>
          </div>
          {pendingTasks.length === 0 ? (
            <p className={styles.empty}>Aucune t&acirc;che en attente</p>
          ) : (
            <div className={styles.taskList}>
              {pendingTasks.map(task => (
                <div key={task._id} className={styles.taskItem}>
                  <span className={`${styles.taskPriority} ${styles[`priority_${task.priority}`]}`} />
                  <span className={styles.taskTitle}>{task.title}</span>
                  <span className={styles.taskDuration}>{task.estimatedDuration}min</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
