import React from 'react';
import { useAuth } from '../hooks/useAuth';

const ProfilePage: React.FC = () => {
  const { user } = useAuth();

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">👤 Профиль</h1>
        <p className="page-subtitle">Информация о пользователе</p>
      </div>

      <div className="card" style={{ maxWidth: 560 }}>
        <div className="form-group">
          <label className="form-label">Имя</label>
          <div className="input" style={{ background: 'var(--color-bg-tertiary)' }}>
            {user?.name || '—'}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Email</label>
          <div className="input" style={{ background: 'var(--color-bg-tertiary)' }}>
            {user?.email}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">ID</label>
          <div className="input" style={{ background: 'var(--color-bg-tertiary)', fontFamily: 'monospace', fontSize: 12 }}>
            {user?.id}
          </div>
        </div>
      </div>
    </>
  );
};

export default ProfilePage;