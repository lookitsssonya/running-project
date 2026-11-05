import React from 'react';
import { render } from '@testing-library/react';
import Icon from './Icon';

test('renders icon svg', () => {
  const { container } = render(<Icon name="lightning" size={24} />);
  const svgElement = container.querySelector('svg');
  expect(svgElement).toBeInTheDocument();
  expect(svgElement).toHaveAttribute('width', '24');
});