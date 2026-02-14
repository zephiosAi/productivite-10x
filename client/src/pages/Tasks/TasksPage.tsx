import { useState, useEffect } from 'react';
import { api } from '../../services/api';
import type { Task, Goal } from '../../types';
import { TaskCard } from './TaskCard';
import { TaskForm } from './TaskForm';
import styles from './TasksPage.module.css';

export function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterGoal, setFilterGoal] = useState('');

  const fetchData = async () => {
    try {
      const params: Record<string, string> = {};
      if (filterStatus) params.status = filterStatus;
      if (filterGoal) params.goal = filterGoal;
      const [t, g] = await Promise.all([
        api.getTasks(params),
        api.getGoals(),
      ]);
      setTasks(t);
      setGoals(g);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [filterStatus, filterGoal]);

  const handleCreate = async (data: Partial<Task>) => {
    await api.createTask(data);
    setShowForm(false);
    fetchData();
  };

  const handleUpdate = async (data: Partial<Task>) => {
    if (editTask) {
      await api.updateTask(editTask._id, data);
      setEditTask(null);
      fetchData();
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('\u00cates-vous s\u00fbr de vouloir supprimer cette t\u00e2che ?')) {
      await api.deleteTask(id);
      fetchData();
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    await api.updateTask(id, { status: status as Task['status'] });
    fetchData();
  };

  if (loading) return <div className="loading">Chargement...</div>;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1>T&acirc;ches</h1>
        <button onClick={() => setShowForm(true)} className={styles.addBtn}>
          + Nouvelle t&acirc;che
        </button>
      </div>

      <div className={styles.filters}>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">Tous les statuts</option>
          <option value="pending">En attente</option>
          <option value="in_progress">En cours</option>
          <option value="completed">Termin&eacute;e</option>
        </select>
        <select value={filterGoal} onChange={e => setFilterGoal(e.target.value)}>
          <option value="">Tous les objectifs</option>
          {goals.map(g => (
            <option key={g._id} value={g._id}>{g.title}</option>
          ))}
        </select>
      </div>

      {tasks.length === 0 ? (
        <div className={styles.emptyState}>
          <p>Aucune t&acirc;che pour le moment.</p>
          <p>Cr&eacute;ez une t&acirc;che li&eacute;e &agrave; un objectif pour commencer !</p>
        </div>
      ) : (
        <div className={styles.taskList}>
          {tasks.map(task => (
            <TaskCard
              key={task._id}
              task={task}
              onEdit={t => setEditTask(t)}
              onDelete={handleDelete}
              onStatusChange={handleStatusChange}
              onUpdate={fetchData}
            />
          ))}
        </div>
      )}

      {(showForm || editTask) && (
        <TaskForm
          task={editTask}
          goals={goals}
          onSubmit={editTask ? handleUpdate : handleCreate}
          onClose={() => { setShowForm(false); setEditTask(null); }}
        />
      )}
    </div>
  );
}
