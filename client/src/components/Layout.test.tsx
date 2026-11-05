import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import Layout from './Layout';
import { useAuth } from '../hooks/AuthContext';

jest.mock('../hooks/AuthContext', () => ({ useAuth: jest.fn() }));

describe('Layout', () => {
  test('renders navigation items', () => {
    (useAuth as jest.Mock).mockReturnValue({ user: { name: 'Test' } });
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Layout><div>Content</div></Layout>
      </MemoryRouter>
    );
    
    expect(screen.getAllByText('Главная').length).toBeGreaterThan(0);
    expect(screen.getByText('Тренировки')).toBeInTheDocument();
    expect(screen.getByText('Прогноз')).toBeInTheDocument();
  });
});