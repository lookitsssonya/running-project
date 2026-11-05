import { formatPace, formatTime, formatDistance } from './api';

describe('Утилиты форматирования', () => {
  test('formatPace правильно форматирует темп', () => {
    expect(formatPace(360)).toBe('6:00');
    expect(formatPace(0)).toBe('—');
  });

  test('formatTime правильно форматирует время', () => {
    expect(formatTime(1800)).toBe('30:00');
    expect(formatTime(3661)).toBe('1:01:01');
  });

  test('formatDistance правильно форматирует дистанцию', () => {
    expect(formatDistance(5000)).toBe('5.00 км');
  });
});