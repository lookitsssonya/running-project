import React, { useState } from 'react';
import { predictionsApi } from '../api/api';
import Icon from '../components/Icon';

const PredictPage: React.FC = () => {
  const [distance, setDistance] = useState(10);
  const [heartrate, setHeartrate] = useState(150);
  const [elevation, setElevation] = useState(50);
  const [type, setType] = useState('easy');

  const [result, setResult] = useState<string | null>(null);
  const [resultSeconds, setResultSeconds] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePredict = async () => {
    setLoading(true);
    setError('');
    setResult(null);
    setResultSeconds(null);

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
      setResultSeconds(response.predicted_pace_seconds);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Ошибка прогноза. ML-сервис запущен?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Прогноз темпа</h1>
          <p className="page-subtitle">Рассчитайте ожидаемый темп тренировки</p>
        </div>
      </div>

      <div className="predict-layout">
        {/* Форма */}
        <div className="card predict-form-card">
          <div className="card-title">Параметры тренировки</div>

          <div className="form-group">
            <label className="form-label">Дистанция, км</label>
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
            <label className="form-label">Средний пульс, уд/мин</label>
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
            <label className="form-label">Набор высоты, м</label>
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
              <option value="easy">Легкая</option>
              <option value="long">Длительная</option>
              <option value="tempo">Темповая</option>
              <option value="interval">Интервальная</option>
              <option value="recovery">Восстановительная</option>
              <option value="race">Соревнование</option>
            </select>
          </div>

          <button
            className="btn btn-primary btn-full"
            onClick={handlePredict}
            disabled={loading}
          >
            <Icon name="target" size={16} />
            {loading ? 'Прогноз...' : 'Рассчитать темп'}
          </button>

          {error && <div className="login-error" style={{ marginTop: 16 }}>{error}</div>}
        </div>

        {/* Результат */}
        <div className={`predict-result-card ${result ? 'filled' : ''}`}>
          <div className="card-title">Результат</div>

          <div className="predict-result-body">
            {result ? (
              <>
                <div className="predict-result-label">Прогнозируемый темп</div>
                <div className="predict-result-value">
                  {result}
                  <span className="predict-result-unit">/км</span>
                </div>
                {resultSeconds && (
                  <div className="predict-result-detail">
                    {resultSeconds.toFixed(0)} сек / км
                  </div>
                )}
                <div className="predict-result-hint">
                  {distance} км · пульс {heartrate} уд/мин · набор {elevation} м
                </div>
              </>
            ) : (
              <div className="predict-empty">
                <div className="predict-empty-icon">
                  <Icon name="chart" size={48} />
                </div>
                <div className="predict-empty-title">Здесь появится прогноз</div>
                <div className="predict-empty-text">
                  Заполните форму слева и нажмите «Рассчитать темп»
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PredictPage;