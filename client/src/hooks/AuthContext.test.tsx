import React from 'react';
import { render, screen, act, waitFor } from '@testing-library/react';
import { AuthProvider, useAuth } from './AuthContext';
import { authApi } from '../api/api';

jest.mock('../api/api', () => ({
  authApi: { me: jest.fn(), login: jest.fn(), register: jest.fn() },
}));

const TestComponent = () => {
  const { user, login, logout, isAuthenticated } = useAuth();
  return (
    <div>
      <div data-testid="auth-status">{isAuthenticated ? 'yes' : 'no'}</div>
      <div data-testid="user-name">{user?.name || 'none'}</div>
      <button onClick={() => login('test@mail.com', 'password')}>Login</button>
      <button onClick={logout}>Logout</button>
    </div>
  );
};

describe('AuthContext', () => {
  beforeEach(() => localStorage.clear());

  test('logs in user and updates state', async () => {
    (authApi.login as jest.Mock).mockResolvedValue({ token: 'fake-token', user: { name: 'Test User' } });
    render(<AuthProvider><TestComponent /></AuthProvider>);
    
    act(() => { screen.getByText('Login').click(); });

    await waitFor(() => {
      expect(screen.getByTestId('auth-status')).toHaveTextContent('yes');
      expect(screen.getByTestId('user-name')).toHaveTextContent('Test User');
    });
  });
});