import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { predictionsApi, formatPace } from '../api/api';

const PredictPage: React.FC = () => {
  const navigate = useNavigate();

  const [distance, setDistance] = useState(10);
  const [heartrate, setHeartrate] = useState(150);
  const [elevation, setElevation] = useState(50);
  const [type, setType] = useState('easy');

  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePredict = async () => {
    setLoading(true);
    setError('');
    setResult(null);

    const now = new Date();

    try {
      const response = await predictionsApi.predictPace({
        distance_km: distance,
        average_heartrate: heartrate,
        total_elevation_gain: elevation,
        hour_of_day: now.getHours(),
        day_of_week: now.getDay(),
        type,
      });
      setResult(response.predicted_pace_formatted);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Ошибка прогноза. ML-сервис запущен?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <button onClick={() => navigate('/workouts')} style={styles.backBtn}>
        ← Назад
      </button>

      <h1 style={styles.title}>🎯 Прогноз темпа</h1>
      <p style={styles.subtitle}>
        ML-модель предскажет ваш темп на основе параметров тренировки
      </p>

      <div style={styles.form}>
        <label style={styles.label}>
          Дистанция (км)
          <input
            type="number"
            value={distance}
            onChange={(e) => setDistance(parseFloat(e.target.value))}
            step="0.1"
            min="1"
            style={styles.input}
          />
        </label>

        <label style={styles.label}>
          Средний пульс
          <input
            type="number"
            value={heartrate}
            onChange={(e) => setHeartrate(parseFloat(e.target.value))}
            min="60"
            max="220"
            style={styles.input}
          />
        </label>

        <label style={styles.label}>
          Набор высоты (м)
          <input
            type="number"
            value={elevation}
            onChange={(e) => setElevation(parseFloat(e.target.value))}
            min="0"
            style={styles.input}
          />
        </label>

        <label style={styles.label}>
          Тип тренировки
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            style={styles.input}
          >
            <option value="easy">Лёгкая</option>
            <option value="long">Длительная</option>
            <option value="tempo">Темповая</option>
            <option value="interval">Интервалы</option>
            <option value="recovery">Восстановительная</option>
            <option value="race">Соревнование</option>
          </select>
        </label>

        <button onClick={handlePredict} disabled={loading} style={styles.button}>
          {loading ? '⏳ Считаю...' : '🎯 Предсказать темп'}
        </button>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      {result && (
        <div style={styles.result}>
          <div style={styles.resultLabel}>Прогноз темпа</div>
          <div style={styles.resultValue}>{result} /км</div>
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
    maxWidth: 480,
    margin: '0 auto',
  },
  backBtn: {
    background: 'none',
    border: 'none',
    color: '#3b82f6',
    fontSize: 14,
    cursor: 'pointer',
    padding: 0,
    marginBottom: 16,
  },
  title: { fontSize: 24, marginBottom: 8 },
  subtitle: { color: '#8892a4', fontSize: 13, marginBottom: 24 },
  form: { display: 'flex', flexDirection: 'column', gap: 16 },
  label: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    fontSize: 13,
    color: '#8892a4',
  },
  input: {
    padding: 12,
    fontSize: 15,
    background: '#1a2235',
    border: '1px solid #2a3a52',
    borderRadius: 8,
    color: '#fff',
    outline: 'none',
  },
  button: {
    padding: 14,
    fontSize: 15,
    fontWeight: 600,
    background: '#3b82f6',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    cursor: 'pointer',
    marginTop: 8,
  },
  error: {
    background: 'rgba(239,68,68,0.15)',
    color: '#ef4444',
    padding: 12,
    borderRadius: 8,
    marginTop: 16,
    fontSize: 13,
  },
  result: {
    marginTop: 24,
    padding: 24,
    background: 'linear-gradient(135deg, #1a2235, #2a3a52)',
    borderRadius: 12,
    textAlign: 'center',
  },
  resultLabel: { fontSize: 13, color: '#8892a4', marginBottom: 8 },
  resultValue: { fontSize: 36, fontWeight: 700, color: '#3b82f6' },
};

export default PredictPage;