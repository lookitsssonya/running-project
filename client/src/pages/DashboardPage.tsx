import React, { useEffect, useState } from 'react';
import {
  api,
  workoutsApi,
  polarApi,
  formatPace,
  formatTime,
  formatDate,
  Workout,
} from '../api/api';
import { useAuth } from '../hooks/AuthContext';
import Icon from '../components/Icon';

const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');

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

  const handlePolarClick = async () => {
    setSyncing(true);
    setSyncMessage('');
    
    try {
      const result = await polarApi.sync(20);
      
      if (result.imported === 0) {
        setSyncMessage('Новых тренировок нет');
      } else {
        setSyncMessage(`Загружено ${result.imported} ${result.imported === 1 ? 'тренировка' : result.imported < 5 ? 'тренировки' : 'тренировок'}`);
      }
      
      await loadWorkouts();
    } catch (err: any) {
      if (err.response?.data?.error === 'Polar not connected') {
        try {
          const response = await api.get('/api/auth/connect-polar-url');
          window.location.href = response.data.url;
        } catch (connectErr) {
          setSyncMessage('Ошибка подключения Polar');
        }
      } else {
        setSyncMessage('Ошибка: ' + (err.response?.data?.error || err.message));
      }
    } finally {
      setSyncing(false);
    }
  };

  const displayName =
    user?.name?.trim() || user?.email?.split('@')[0] || 'бегун';

  const totalDistance = workouts.length > 0 
    ? workouts.reduce((s, w) => s + (w.distance || 0), 0) / 1000 
    : 0;
  const totalTime = workouts.reduce((s, w) => s + w.movingTime, 0);
  const paces = workouts.filter((w) => w.averagePace > 0).map((w) => w.averagePace);
  const avgPace = paces.length > 0 ? Math.round(paces.reduce((a, b) => a + b, 0) / paces.length) : 0;
  const recentWorkouts = workouts.slice(0, 4);

  const totalHours = Math.floor(totalTime / 3600);
  const totalMinutes = Math.round((totalTime % 3600) / 60);

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Привет, {displayName}!</h1>
      </div>

      <div className="sync-card">
        <div className="sync-card-content">
          <div className="sync-card-icon">
            <Icon name="sync" size={20} />
          </div>
          <div>
            <div className="sync-card-title">Синхронизация тренировок</div>
            <div className="sync-card-text">
              Нажмите, чтобы подключить аккаунт и загрузить тренировки
            </div>
          </div>
        </div>
        <button className="btn btn-primary" onClick={handlePolarClick} disabled={syncing}>
          {syncing ? 'Загрузка...' : 'Синхронизировать'}
        </button>
      </div>

      {syncMessage && (
        <div className="sync-message">
          <Icon name="chart" size={14} />
          {syncMessage}
        </div>
      )}

      <div className="metrics-grid">
        <div className="metric-card accent">
          <span className="metric-label">Всего пройдено</span>
          <div className="metric-value-row">
            <span className="metric-value">{totalDistance.toFixed(0)}</span>
            <span className="metric-unit">км</span>
          </div>
          <span className="metric-sub">Суммарная дистанция</span>
        </div>

        <div className="metric-card">
          <span className="metric-label">Средний темп</span>
          <div className="metric-value-row">
            <span className="metric-value">{formatPace(avgPace)}</span>
            <span className="metric-unit">/км</span>
          </div>
          <span className="metric-sub">По всем тренировкам</span>
        </div>

        <div className="metric-card">
          <span className="metric-label">Тренировок</span>
          <div className="metric-value-row">
            <span className="metric-value">{workouts.length}</span>
            <span className="metric-unit">шт</span>
          </div>
          <span className="metric-sub">За всё время</span>
        </div>

        <div className="metric-card">
          <span className="metric-label">Общее время</span>
          <div className="metric-value-row">
            <span className="metric-value">
              {totalHours > 0 ? (
                <>
                  {totalHours}
                  <span className="metric-unit" style={{ fontSize: '14px', marginRight: '4px' }}>ч</span>
                </>
              ) : null}
              {totalMinutes}
            </span>
            <span className="metric-unit">мин</span>
          </div>
          <span className="metric-sub">В движении</span>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Последние тренировки</div>
        {loading ? (
          <div className="loader"></div>
        ) : recentWorkouts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px' }}>
            <p style={{ fontSize: '20px', fontWeight: 600, color: 'var(--color-text)' }}>Пока нет тренировок</p>
            <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginTop: '8px' }}>
              Нажмите «Синхронизировать» выше, чтобы загрузить свои пробежки
            </p>
          </div>
        ) : (
          <div className="workouts-table">
            <div className="workouts-header">
              <span className="col-name">Тренировка</span>
              <span className="col-dist">Дистанция</span>
              <span className="col-time">Время</span>
              <span className="col-pace">Темп</span>
            </div>
            {recentWorkouts.map((w) => (
              <div key={w.id} className="workout-row">
                <div className="col-name">
                  <div className="workout-name">
                    {w.name}
                    <span className={`run-badge ${w.type}`}>{w.type}</span>
                  </div>
                  <div className="workout-meta">{formatDate(w.workoutDate)}</div>
                </div>
                
                <div className="col-dist">
                  <div className="workout-value">
                    {(w.distance / 1000).toFixed(1)}
                    <span className="workout-unit">км</span>
                  </div>
                </div>
                
                <div className="col-time">
                  <div className="workout-value">
                    {formatTime(w.movingTime)}
                  </div>
                </div>
                
                <div className="col-pace">
                  <div className="workout-value">
                    {formatPace(w.averagePace)}
                    <span className="workout-unit">/км</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;