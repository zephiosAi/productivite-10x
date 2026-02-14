import { useState, useEffect } from 'react';
import { api } from '../../services/api';
import type { Goal } from '../../types';
import { GoalCard } from './GoalCard';
import { GoalForm } from './GoalForm';
import styles from './GoalsPage.module.css';

export function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editGoal, setEditGoal] = useState<Goal | null>(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPriority, setFilterPriority] = useState('');

  const fetchGoals = async () => {
    try {
      const params: Record<string, string> = {};
      if (filterStatus) params.status = filterStatus;
      if (filterPriority) params.priority = filterPriority;
      const data = await api.getGoals(params);
      setGoals(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchGoals(); }, [filterStatus, filterPriority]);

  const handleCreate = async (data: Partial<Goal>) => {
    await api.createGoal(data);
    setShowForm(false);
    fetchGoals();
  };

  const handleUpdate = async (data: Partial<Goal>) => {
    if (editGoal) {
      await api.updateGoal(editGoal._id, data);
      setEditGoal(null);
      fetchGoals();
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('\u00cates-vous s\u00fbr de vouloir supprimer cet objectif ?')) {
      await api.deleteGoal(id);
      fetchGoals();
    }
  };

  const handleProgress = async (id: string, progress: number) => {
    await api.updateGoalProgress(id, progress);
    fetchGoals();
  };

  if (loading) return <div className="loading">Chargement...</div>;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1>Objectifs</h1>
        <button onClick={() => setShowForm(true)} className={styles.addBtn}>
          + Nouvel objectif
        </button>
      </div>

      <div className={styles.filters}>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">Tous les statuts</option>
          <option value="not_started">Non commenc&eacute;</option>
          <option value="in_progress">En cours</option>
          <option value="completed">Termin&eacute;</option>
          <option value="on_hold">En pause</option>
        </select>
        <select value={filterPriority} onChange={e => setFilterPriority(e.target.value)}>
          <option value="">Toutes les priorit&eacute;s</option>
          {[1, 2, 3, 4, 5].map(n => (
            <option key={n} value={n}>Priorit&eacute; {n}</option>
          ))}
        </select>
      </div>

      {goals.length === 0 ? (
        <div className={styles.emptyState}>
          <p>Aucun objectif pour le moment.</p>
          <p>Cr&eacute;ez votre premier objectif SMART pour commencer !</p>
        </div>
      ) : (
        <div className={styles.grid}>
          {goals.map(goal => (
            <GoalCard
              key={goal._id}
              goal={goal}
              onEdit={g => setEditGoal(g)}
              onDelete={handleDelete}
              onProgressChange={handleProgress}
            />
          ))}
        </div>
      )}

      {(showForm || editGoal) && (
        <GoalForm
          goal={editGoal}
          onSubmit={editGoal ? handleUpdate : handleCreate}
          onClose={() => { setShowForm(false); setEditGoal(null); }}
        />
      )}
    </div>
  );
}
