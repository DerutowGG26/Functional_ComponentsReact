import { render, screen } from '@testing-library/react';
import { App } from './App';
import userEvent from '@testing-library/user-event';

describe('App', () => {
  test('renders the starting heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
  });
  test('display last searched city and units after search', async () => {
    const user = userEvent.setup();
    render(<App />);
    const cityInput = screen.getByRole('textbox', { name: /city name/iu });
    const unitsSelect = screen.getByRole('combobox', { name: /temperature units/iu });
    const searchButton = screen.getByRole('button', { name: /search/iu });

    await user.type(cityInput, 'Warsaw');
    await user.selectOptions(unitsSelect, 'imperial');
    await user.click(searchButton);

    expect(screen.getByText(/last search: warsaw \(imperial\)/iu)).toBeInTheDocument();
  });
});
