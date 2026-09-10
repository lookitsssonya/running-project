import React, { useEffect, useState } from 'react';
import { workoutsApi, smashrunApi, formatPace, formatDistance, formatTime, formatDate, Workout } from '../api/api';
import { useAuth } from '../hooks/useAuth';

const HomePage: React.FC = () => {
  const { user } = useAuth();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const loadWorkouts = async () => {
    try {
      const data = await workoutsApi.list();
      setWorkouts(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkouts();
  }, []);

  const handleSync = async () => {
    setSyncing(true);
    try {
      await smashrunApi.sync(20);
      await loadWorkouts();
    } catch (err: any) {
      alert('Ошибка: ' + (err.response?.data?.error || err.message));
    } finally {
      setSyncing(false);
    }
  };

  // Метрики за всё время
  const totalDistance = workouts.reduce((s, w) => s + w.distance, 0) / 1000;
  const totalTime = workouts.reduce((s, w) => s + w.movingTime, 0);
  const paces = workouts.filter(w => w.averagePace > 0).map(w => w.averagePace);
  const avgPace = paces.length > 0 ? Math.round(paces.reduce((a, b) => a + b, 0) / paces.length) : 0;
  const recentWorkouts = workouts.slice(0, 5);

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Привет, {user?.name || 'бегун'}! 👋</h1>
        <p className="page-subtitle">Сводка за всё время</p>
      </div>

      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-icon">📏</div>
          <div className="metric-info">
            <div className="metric-value">{totalDistance.toFixed(1)} км</div>
            <div className="metric-label">Всего пройдено</div>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">🏋️</div>
          <div className="metric-info">
            <div className="metric-value">{workouts.length}</div>
            <div className="metric-label">Тренировок</div>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">⚡</div>
          <div className="metric-info">
            <div className="metric-value">{formatPace(avgPace)}</div>
            <div className="metric-label">Средний темп</div>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">⏱️</div>
          <div className="metric-info">
            <div className="metric-value">{formatTime(totalTime)}</div>
            <div className="metric-label">Общее время</div>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-title">🔄 Синхронизация</div>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: 14, marginBottom: 16 }}>
          Загрузите последние тренировки из Smashrun
        </p>
        <button className="btn btn-primary" onClick={handleSync} disabled={syncing}>
          {syncing ? '⏳ Синхронизация...' : '🔄 Синхронизировать Smashrun'}
        </button>
      </div>

      <h2 className="card-title" style={{ marginTop: 32 }}>Последние тренировки</h2>

      {loading ? (
        <div className="loader"></div>
      ) : recentWorkouts.length === 0 ? (
        <p className="loading-text">Пока нет тренировок. Нажмите «Синхронизировать».</p>
      ) : (
        <div className="workouts-list">
          {recentWorkouts.map((w) => (
            <div key={w.id} className="workout-row">
              <div className="workout-row-badge">🏃</div>
              <div className="workout-row-info">
                <div className="workout-row-name">{w.name}</div>
                <div className="workout-row-meta">
                  <span>{formatDate(w.workoutDate)}</span>
                  <span>📏 {formatDistance(w.distance)}</span>
                  <span>⚡ {formatPace(w.averagePace)} /км</span>
                </div>
              </div>
              <span className="workout-row-source">{w.source}</span>
            </div>
          ))}
        </div>
      )}
    </>
  );
};

export default HomePage;