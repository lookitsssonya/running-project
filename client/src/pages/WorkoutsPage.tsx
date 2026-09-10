import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { workoutsApi, smashrunApi, formatPace, formatDistance, formatTime, formatDate, Workout } from '../api/api';
import { useAuth } from '../hooks/useAuth';

const WorkoutsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState('');

  const loadWorkouts = async () => {
    try {
      setLoading(true);
      const data = await workoutsApi.list();
      setWorkouts(data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Ошибка загрузки');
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
      const result = await smashrunApi.sync(20);
      alert(`Импортировано: ${result.imported}, пропущено: ${result.skipped}`);
      await loadWorkouts();
    } catch (err: any) {
      alert('Ошибка синхронизации: ' + (err.response?.data?.error || err.message));
    } finally {
      setSyncing(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>🏃 Runwise</h1>
          <p style={styles.subtitle}>Привет, {user?.name || user?.email}</p>
        </div>
        <button onClick={handleLogout} style={styles.logoutBtn}>
          Выйти
        </button>
      </div>

      <div style={styles.actions}>
        <button onClick={handleSync} disabled={syncing} style={styles.syncBtn}>
          {syncing ? '⏳ Синхронизация...' : '🔄 Синхронизировать Smashrun'}
        </button>
        <button onClick={() => navigate('/predict')} style={styles.predictBtn}>
          🎯 Прогноз темпа
        </button>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      {loading ? (
        <p style={styles.empty}>Загрузка...</p>
      ) : workouts.length === 0 ? (
        <p style={styles.empty}>
          Пока нет тренировок. Нажмите "Синхронизировать Smashrun".
        </p>
      ) : (
        <div style={styles.list}>
          <h2 style={styles.sectionTitle}>Тренировки ({workouts.length})</h2>
          {workouts.map((w) => (
            <div key={w.id} style={styles.card}>
              <div style={styles.cardHeader}>
                <span style={styles.cardName}>{w.name}</span>
                <span style={styles.cardDate}>{formatDate(w.workoutDate)}</span>
              </div>
              <div style={styles.cardStats}>
                <span>📏 {formatDistance(w.distance)}</span>
                <span>⏱️ {formatTime(w.movingTime)}</span>
                <span>⚡ {formatPace(w.averagePace)} /км</span>
                {w.averageHeartrate && <span>❤️ {Math.round(w.averageHeartrate)}</span>}
              </div>
              <div style={styles.cardSource}>
                Источник: {w.source} · Тип: {w.type}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    background: '#0f1419',
    color: '#fff',
    padding: 20,
    fontFamily: '-apple-system, sans-serif',
    maxWidth: 600,
    margin: '0 auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: { fontSize: 24, margin: 0 },
  subtitle: { color: '#8892a4', margin: '4px 0 0 0', fontSize: 13 },
  logoutBtn: {
    padding: '8px 16px',
    background: 'transparent',
    color: '#8892a4',
    border: '1px solid #2a3a52',
    borderRadius: 8,
    cursor: 'pointer',
    fontSize: 13,
  },
  actions: {
    display: 'flex',
    gap: 10,
    marginBottom: 20,
  },
  syncBtn: {
    flex: 1,
    padding: 12,
    background: '#1a2235',
    color: '#fff',
    border: '1px solid #2a3a52',
    borderRadius: 8,
    cursor: 'pointer',
    fontSize: 14,
  },
  predictBtn: {
    flex: 1,
    padding: 12,
    background: '#3b82f6',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    cursor: 'pointer',
    fontSize: 14,
  },
  sectionTitle: { fontSize: 16, marginBottom: 12 },
  list: { display: 'flex', flexDirection: 'column', gap: 12 },
  card: {
    background: '#1a2235',
    border: '1px solid #2a3a52',
    borderRadius: 12,
    padding: 16,
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  cardName: { fontWeight: 600, fontSize: 15 },
  cardDate: { color: '#8892a4', fontSize: 12 },
  cardStats: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 12,
    fontSize: 14,
    color: '#e5e7eb',
  },
  cardSource: {
    marginTop: 8,
    fontSize: 11,
    color: '#8892a4',
  },
  empty: { textAlign: 'center', color: '#8892a4', padding: 40 },
  error: {
    background: 'rgba(239,68,68,0.15)',
    color: '#ef4444',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
};

export default WorkoutsPage;