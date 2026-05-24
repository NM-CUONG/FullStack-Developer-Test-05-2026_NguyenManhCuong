import {render, screen} from '@testing-library/react';
import App from './App';

test('renders the volume discount form', () => {
  render(<App />);

  expect(screen.getByText(/Create volume discount/i)).toBeInTheDocument();
  expect(screen.getByDisplayValue('Volume discount #2')).toBeInTheDocument();
  expect(screen.getByText(/Preview/i)).toBeInTheDocument();
});
