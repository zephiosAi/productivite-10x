import { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { api } from '../../services/api';
import type { Performance } from '../../types';
import styles from './PerformancePage.module.css';

export function PerformancePage() {
  const [perf, setPerf] = useState<Performance | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getPerformance()
      .then(setPerf)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Chargement...</div>;

  const daily = perf?.dailyMetrics || [];
  const last14 = daily.slice(-14).map(m => ({
    date: new Date(m.date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }),
    focusScore: m.focusScore,
    discipline: m.disciplineScore,
    planned: m.plannedTasks,
    completed: m.completedTasks,
  }));

  const weekly = perf?.weeklyMetrics;
  const monthly = perf?.monthlyMetrics;
  const trends = perf?.performanceTrends;
  const insights = perf?.insights || [];

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Performance</h1>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statValue}>{weekly?.disciplineScore || 0}%</div>
          <div className={styles.statLabel}>Score discipline</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statValue}>{weekly?.productiveHours || 0}h</div>
          <div className={styles.statLabel}>Heures productives</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statValue}>{weekly?.tasksCompleted || 0}</div>
          <div className={styles.statLabel}>T&acirc;ches compl&eacute;t&eacute;es</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statValue}>{trends?.consistencyScore || 0}%</div>
          <div className={styles.statLabel}>Consistance</div>
        </div>
      </div>

      <div className={styles.chartsGrid}>
        <div className={styles.chartCard}>
          <h2>Score Focus (14 derniers jours)</h2>
          {last14.length === 0 ? (
            <p className={styles.empty}>Pas encore de donn&eacute;es</p>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={last14}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" fontSize={11} />
                <YAxis domain={[0, 100]} fontSize={11} />
                <Tooltip />
                <Line type="monotone" dataKey="focusScore" stroke="#6366f1" strokeWidth={2} name="Focus" />
                <Line type="monotone" dataKey="discipline" stroke="#8b5cf6" strokeWidth={2} name="Discipline" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className={styles.chartCard}>
          <h2>T&acirc;ches (7 derniers jours)</h2>
          {last14.length === 0 ? (
            <p className={styles.empty}>Pas encore de donn&eacute;es</p>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={last14.slice(-7)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" fontSize={11} />
                <YAxis fontSize={11} />
                <Tooltip />
                <Bar dataKey="planned" fill="#c7d2fe" name="Planifi\u00e9es" />
                <Bar dataKey="completed" fill="#6366f1" name="Compl\u00e9t\u00e9es" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className={styles.bottomGrid}>
        <div className={styles.trendsCard}>
          <h2>Tendances</h2>
          <div className={styles.trendsList}>
            <div className={styles.trendItem}>
              <span className={styles.trendLabel}>Jour le plus productif</span>
              <span className={styles.trendValue}>{trends?.mostProductiveDay || '-'}</span>
            </div>
            <div className={styles.trendItem}>
              <span className={styles.trendLabel}>Heure la plus productive</span>
              <span className={styles.trendValue}>{trends?.mostProductiveTime || '-'}</span>
            </div>
            <div className={styles.trendItem}>
              <span className={styles.trendLabel}>Taux d'am&eacute;lioration</span>
              <span className={styles.trendValue}>{trends?.improvementRate ? `${trends.improvementRate}%` : '-'}</span>
            </div>
            <div className={styles.trendItem}>
              <span className={styles.trendLabel}>Objectifs compl&eacute;t&eacute;s (mois)</span>
              <span className={styles.trendValue}>{monthly?.goalsCompleted || 0}</span>
            </div>
          </div>
        </div>

        <div className={styles.insightsCard}>
          <h2>Insights</h2>
          {insights.length === 0 ? (
            <p className={styles.empty}>Pas encore d'insights g&eacute;n&eacute;r&eacute;s</p>
          ) : (
            <div className={styles.insightsList}>
              {insights.slice(-5).reverse().map((insight, i) => (
                <div key={i} className={`${styles.insight} ${styles[`insight_${insight.type}`]}`}>
                  <div className={styles.insightHeader}>
                    <span className={styles.insightType}>
                      {insight.type === 'strength' ? 'Force' : insight.type === 'weakness' ? 'Faiblesse' : 'Opportunit\u00e9'}
                    </span>
                    <span className={styles.insightDate}>
                      {new Date(insight.date).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                  <p className={styles.insightDesc}>{insight.description}</p>
                  <p className={styles.insightAction}>{insight.suggestedAction}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
