import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, register } = useAuth();

  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isRegistering) {
        await register(email, password, name);
      } else {
        await login(email, password);
      }
      navigate('/workouts');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Ошибка входа');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>🏃 Runwise</h1>
        <p style={styles.subtitle}>AI тренер для бегунов</p>

        <form onSubmit={handleSubmit} style={styles.form}>
          {isRegistering && (
            <input
              type="text"
              placeholder="Имя"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={styles.input}
            />
          )}

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={styles.input}
          />

          <input
            type="password"
            placeholder="Пароль (мин. 8 символов)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
            style={styles.input}
          />

          {error && <div style={styles.error}>{error}</div>}

          <button type="submit" disabled={loading} style={styles.button}>
            {loading ? 'Загрузка...' : isRegistering ? 'Зарегистрироваться' : 'Войти'}
          </button>
        </form>

        <button
          onClick={() => setIsRegistering(!isRegistering)}
          style={styles.switchButton}
        >
          {isRegistering ? 'Уже есть аккаунт? Войти' : 'Нет аккаунта? Зарегистрироваться'}
        </button>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #0f1419 0%, #1a2235 100%)',
    fontFamily: '-apple-system, sans-serif',
  },
  card: {
    background: '#1a2235',
    border: '1px solid #2a3a52',
    borderRadius: 16,
    padding: 32,
    width: '100%',
    maxWidth: 360,
    textAlign: 'center',
  },
  title: { fontSize: 28, color: '#fff', margin: 0 },
  subtitle: { color: '#8892a4', marginTop: 4, marginBottom: 24 },
  form: { display: 'flex', flexDirection: 'column', gap: 12 },
  input: {
    padding: 12,
    fontSize: 15,
    background: '#0f1419',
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
    padding: 10,
    borderRadius: 8,
    fontSize: 13,
  },
  switchButton: {
    background: 'none',
    border: 'none',
    color: '#3b82f6',
    fontSize: 13,
    marginTop: 16,
    cursor: 'pointer',
  },
};

export default LoginPage;