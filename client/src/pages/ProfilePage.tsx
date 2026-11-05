import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '../hooks/AuthContext';
import { workoutsApi, formatTime, formatPace, Workout } from '../api/api';
import Icon from '../components/Icon';

interface PersonalBest {
  label: string;
  targetMeters: number;
  workout: Workout;
  pace: number;
}

const PB_TARGETS: { label: string; meters: number }[] = [
  { label: '5K',      meters: 5000  },
  { label: '10K',     meters: 10000 },
  { label: 'Half',    meters: 21097 },
  { label: 'Марафон', meters: 42195 },
];

const TOLERANCE = 0.05;

const ProfilePage: React.FC = () => {
  const { user, logout, updateProfile } = useAuth();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);

  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    workoutsApi.list()
      .then(setWorkouts)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (editingName && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingName]);

  const startEdit = () => {
    setNameDraft(user?.name || '');
    setSaveError('');
    setEditingName(true);
  };

  const cancelEdit = () => {
    setEditingName(false);
    setSaveError('');
  };

  const saveEdit = async () => {
    const trimmed = nameDraft.trim();
    if (!trimmed) {
      setSaveError('Имя не может быть пустым');
      return;
    }
    if (trimmed === user?.name) {
      setEditingName(false);
      return;
    }
    setSaving(true);
    setSaveError('');
    try {
      await updateProfile({ name: trimmed });
      setEditingName(false);
    } catch (err: any) {
      setSaveError(err.response?.data?.error || 'Не удалось сохранить');
    } finally {
      setSaving(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') saveEdit();
    if (e.key === 'Escape') cancelEdit();
  };

  const totalRuns = workouts.length;
  const totalMeters = workouts.reduce((s, w) => s + (w.distance || 0), 0);
  const totalSeconds = workouts.reduce((s, w) => s + (w.movingTime || 0), 0);
  const totalKm = (totalMeters / 1000).toFixed(1);

  const personalBests: PersonalBest[] = PB_TARGETS.map((target) => {
    const lower = target.meters * (1 - TOLERANCE);
    const upper = target.meters * (1 + TOLERANCE);
    const candidates = workouts.filter(
      (w) => w.distance >= lower && w.distance <= upper && w.movingTime > 0
    );
    if (candidates.length === 0) return null;
    const best = candidates.reduce((a, b) => (a.movingTime < b.movingTime ? a : b));
    const pace = best.averagePace && best.averagePace > 0
      ? best.averagePace
      : Math.round(best.movingTime / (best.distance / 1000));
    return { label: target.label, targetMeters: target.meters, workout: best, pace };
  }).filter((pb): pb is PersonalBest => pb !== null);

  const initial = (user?.name || user?.email || 'U').charAt(0).toUpperCase();

  return (
    <div className="page">
      <div className="profile-hero">
        <div className="profile-hero-row">
          <div className="profile-avatar">{initial}</div>
          <div style={{ flex: 1 }}>
            <div className="profile-name">{user?.name || 'Бегун'}</div>
            <div className="profile-bio">{user?.email}</div>
          </div>
        </div>

        <div className="profile-stats">
          <div className="profile-stat">
            <div className="profile-stat-value">{totalRuns}</div>
            <div className="profile-stat-label">Тренировок</div>
          </div>
          <div className="profile-stat">
            <div className="profile-stat-value">
              {totalKm}
              <span className="profile-stat-unit">км</span>
            </div>
            <div className="profile-stat-label">Дистанция</div>
          </div>
          <div className="profile-stat">
            <div className="profile-stat-value">{formatTime(totalSeconds)}</div>
            <div className="profile-stat-label">Общее время</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">
          <Icon name="trophy" size={14} />
          Личные рекорды
        </div>
        {loading ? (
          <div className="loader"></div>
        ) : personalBests.length === 0 ? (
          <p className="loading-text" style={{ fontSize: '15px', color: 'var(--color-text-secondary)', textAlign: 'center', padding: '20px 0' }}>
            У вас пока нет рекордов. Загрузите тренировки, чтобы система рассчитала ваши лучшие результаты.
          </p>
        ) : (
          <div>
            {personalBests.map((pb) => (
              <div key={pb.label} className="pb-row">
                <div>
                  <span className="pb-race">{pb.label}</span>
                  <span className="pb-date">
                    {new Date(pb.workout.workoutDate).toLocaleDateString('ru-RU', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="pb-time">{formatTime(pb.workout.movingTime)}</div>
                  <div className="pb-date">
                    {(pb.workout.distance / 1000).toFixed(2)} км · {formatPace(pb.pace)} /км
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-title">Аккаунт</div>

        <div className="info-row">
          <span className="info-label">Email</span>
          <span className="info-value">{user?.email}</span>
        </div>

        <div className="info-row">
          <span className="info-label">Имя</span>

          {editingName ? (
            <div className="name-edit">
              <input
                ref={inputRef}
                type="text"
                className="input name-edit-input"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={saving}
                placeholder="Ваше имя"
              />
              <button
                className="name-edit-btn save"
                onClick={saveEdit}
                disabled={saving}
                title="Сохранить"
                type="button"
              >
                <Icon name="check" size={16} />
              </button>
              <button
                className="name-edit-btn cancel"
                onClick={cancelEdit}
                disabled={saving}
                title="Отмена"
                type="button"
              >
                <Icon name="close" size={16} />
              </button>
            </div>
          ) : (
            <div className="name-view">
              <span className="info-value">{user?.name || '—'}</span>
              <button
                className="name-edit-trigger"
                onClick={startEdit}
                title="Редактировать имя"
                type="button"
              >
                <Icon name="edit" size={15} />
              </button>
            </div>
          )}
        </div>

        {saveError && (
          <div className="login-error" style={{ marginTop: 12 }}>
            {saveError}
          </div>
        )}
      </div>

      <button className="btn btn-danger btn-full" onClick={logout}>
        <Icon name="logout" size={16} />
        Выйти
      </button>
    </div>
  );
};

export default ProfilePage;