import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import LoginPage from './LoginPage';

jest.mock('../hooks/AuthContext', () => ({
  useAuth: () => ({ login: jest.fn(), register: jest.fn() }),
}));

describe('LoginPage', () => {
  test('switches between login and register', () => {
    render(<MemoryRouter><LoginPage /></MemoryRouter>);
    expect(screen.getByText('Вход')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Зарегистрироваться'));
    expect(screen.getByText('Регистрация')).toBeInTheDocument();
  });
});