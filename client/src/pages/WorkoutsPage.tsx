import React, { useEffect, useState } from 'react';
import { workoutsApi, formatPace, formatDistance, formatTime, formatDate, Workout } from '../api/api';

const WorkoutsPage: React.FC = () => {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    workoutsApi.list()
      .then(setWorkouts)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">📅 Тренировки</h1>
        <p className="page-subtitle">Всего: {workouts.length}</p>
      </div>

      {loading ? (
        <div className="loader"></div>
      ) : workouts.length === 0 ? (
        <p className="loading-text">Нет тренировок</p>
      ) : (
        <div className="workouts-list">
          {workouts.map((w) => (
            <div key={w.id} className="workout-row">
              <div className="workout-row-badge">🏃</div>
              <div className="workout-row-info">
                <div className="workout-row-name">{w.name}</div>
                <div className="workout-row-meta">
                  <span>{formatDate(w.workoutDate)}</span>
                  <span>📏 {formatDistance(w.distance)}</span>
                  <span>⏱️ {formatTime(w.movingTime)}</span>
                  <span>⚡ {formatPace(w.averagePace)} /км</span>
                  {w.averageHeartrate && <span>❤️ {Math.round(w.averageHeartrate)}</span>}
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

export default WorkoutsPage;