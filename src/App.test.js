import { render, screen } from '@testing-library/react';
import App from './App';

test('shows the title and starts with a GPA of 4.000', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: 'GPA Calculator' })).toBeInTheDocument();
  expect(screen.getAllByText('4.000').length).toBeGreaterThan(0);
});
