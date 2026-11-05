import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import DashboardPage from './DashboardPage';
import { workoutsApi } from '../api/api';

jest.mock('../hooks/AuthContext', () => ({
  useAuth: () => ({ user: { name: 'Test Runner' } }),
}));

jest.mock('../api/api', () => {
  const actual = jest.requireActual('../api/api');
  return {
    ...actual,
    workoutsApi: { list: jest.fn() },
    polarApi: { sync: jest.fn() },
    api: { get: jest.fn() },
  };
});

describe('DashboardPage', () => {
  test('renders welcome message and empty state', async () => {
    (workoutsApi.list as jest.Mock).mockResolvedValue([]);

    render(<DashboardPage />);

    expect(screen.getByText('Привет, Test Runner!')).toBeInTheDocument();
    
    await waitFor(() => {
      expect(screen.getByText(/Пока нет тренировок/i)).toBeInTheDocument();
    });
  });
});