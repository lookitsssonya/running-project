import React, { useEffect, useState } from 'react';
import {
  workoutsApi,
  formatPace,
  formatTime,
  formatDate,
  Workout,
} from '../api/api';

const RunLogPage: React.FC = () => {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    workoutsApi.list()
      .then(setWorkouts)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Тренировки</h1>
          <p className="page-subtitle">Всего: {workouts.length} тренировок</p>
        </div>
      </div>

      {loading ? (
        <div className="loader"></div>
      ) : workouts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <p style={{ fontSize: '22px', fontWeight: 600, color: 'var(--color-text)' }}>Здесь пока пусто</p>
          <p style={{ fontSize: '15px', color: 'var(--color-text-secondary)', marginTop: '8px' }}>
            Перейдите на главную страницу и синхронизируйте тренировки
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
          
          {workouts.map((w) => (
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
  );
};

export default RunLogPage;