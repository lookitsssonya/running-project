import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/AuthContext';
import Icon from '../components/Icon';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, register } = useAuth();

  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Проверка чекбокса при регистрации
    if (isRegistering && !agree) {
      setError('Необходимо согласие на обработку персональных данных');
      return;
    }

    setLoading(true);

    try {
      if (isRegistering) {
        await register(email, password, name);
      } else {
        await login(email, password);
      }
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Ошибка входа');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* Левая панель */}
      <div className="login-left">
        <div className="app-logo">
          <div className="app-logo-icon">
            <Icon name="lightning" size={16} className="icon-filled" />
          </div>
          <span className="app-logo-text">Runwise</span>
        </div>

        <div>
          <p className="login-tag">Анализ тренировок</p>
          <h2 className="login-hero-title">
            Тренируйся<br />умнее.
          </h2>
          <h2 className="login-hero-title-accent">
            Беги быстрее.
          </h2>
          <p className="login-hero-text">
            Загружай данные из Smashrun, следи за прогрессом и узнавай свой идеальный темп.
          </p>
        </div>
        
        <div style={{ height: '40px' }}></div>
      </div>

      {/* Правая панель (форма) */}
      <div className="login-right">
        <form className="login-form" onSubmit={handleSubmit}>
          <div className="login-header-centered">
            <h1 className="login-heading">
              {isRegistering ? 'Регистрация' : 'Вход'}
            </h1>
            <p className="login-subheading">
              {isRegistering
                ? 'Создайте аккаунт, чтобы начать'
                : 'Рады видеть вас снова'}
            </p>
          </div>

          {isRegistering && (
            <div className="form-group">
              <label className="form-label">Имя</label>
              <input
                type="text"
                className="input"
                placeholder="Ваше имя"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Электронная почта</label>
            <input
              type="email"
              className="input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Пароль</label>
            <input
              type="password"
              className="input"
              placeholder="Минимум 8 символов"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
            />
          </div>

          {/* Чекбокс согласия (только для регистрации) */}
          {isRegistering && (
            <div className="checkbox-group">
              <input
                type="checkbox"
                id="agree"
                className="checkbox-input"
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
              />
              <label htmlFor="agree" className="checkbox-label">
                Я согласен с условиями пользования и политикой обработки персональных данных
              </label>
            </div>
          )}

          {error && <div className="login-error">{error}</div>}

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Загрузка...' : isRegistering ? 'Зарегистрироваться' : 'Войти'}
          </button>

          <p className="login-switch">
            {isRegistering ? 'Уже есть аккаунт?' : 'Нет аккаунта?'}
            <button type="button" onClick={() => {
              setIsRegistering(!isRegistering);
              setError('');
            }}>
              {isRegistering ? 'Войти' : 'Зарегистрироваться'}
            </button>
          </p>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;