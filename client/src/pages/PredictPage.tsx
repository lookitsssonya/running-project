import React, { useState } from 'react';
import { predictionsApi } from '../api/api';

const PredictPage: React.FC = () => {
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
    <>
      <div className="page-header">
        <h1 className="page-title">🎯 Прогноз темпа</h1>
        <p className="page-subtitle">
          ML-модель предскажет ваш темп по параметрам тренировки
        </p>
      </div>

      <div className="card" style={{ maxWidth: 560 }}>
        <div className="form-group">
          <label className="form-label">Дистанция (км)</label>
          <input
            type="number"
            className="input"
            value={distance}
            onChange={(e) => setDistance(parseFloat(e.target.value))}
            step="0.1"
            min="1"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Средний пульс (уд/мин)</label>
          <input
            type="number"
            className="input"
            value={heartrate}
            onChange={(e) => setHeartrate(parseFloat(e.target.value))}
            min="60"
            max="220"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Набор высоты (м)</label>
          <input
            type="number"
            className="input"
            value={elevation}
            onChange={(e) => setElevation(parseFloat(e.target.value))}
            min="0"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Тип тренировки</label>
          <select
            className="input"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="easy">Лёгкая</option>
            <option value="long">Длительная</option>
            <option value="tempo">Темповая</option>
            <option value="interval">Интервалы</option>
            <option value="recovery">Восстановительная</option>
            <option value="race">Соревнование</option>
          </select>
        </div>

        <button
          className="btn btn-primary btn-full"
          onClick={handlePredict}
          disabled={loading}
          style={{ marginTop: 8 }}
        >
          {loading ? '⏳ Считаю...' : '🎯 Предсказать темп'}
        </button>

        {error && <div className="login-error" style={{ marginTop: 16 }}>{error}</div>}
      </div>

      {result && (
        <div className="predict-result animate-fade-up" style={{ maxWidth: 560 }}>
          <div className="predict-result-label">Прогноз темпа</div>
          <div className="predict-result-value">
            {result}
            <span className="predict-result-unit">/км</span>
          </div>
        </div>
      )}
    </>
  );
};

export default PredictPage;