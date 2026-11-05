import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import PredictPage from './PredictPage';
import { predictionsApi } from '../api/api';

jest.mock('../api/api', () => ({
  predictionsApi: { predictPace: jest.fn() },
}));

describe('PredictPage', () => {
  test('displays prediction result', async () => {
    (predictionsApi.predictPace as jest.Mock).mockResolvedValue({
      predicted_pace_formatted: '5:20',
      predicted_pace_seconds: 320,
    });

    render(<PredictPage />);
    fireEvent.click(screen.getByText('Рассчитать темп'));

    await waitFor(() => {
      expect(screen.getByText('5:20')).toBeInTheDocument();
    });
  });
});