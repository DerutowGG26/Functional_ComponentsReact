import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import SearchBar from './SearchBar';

test('calls onSearch with enter city and units on submit button', async () => {
  const user = userEvent.setup();
  const handleSearch = vi.fn();

  render(<SearchBar onSearch={handleSearch} />);

  const cityInput = screen.getByRole('textbox', { name: /city name/iu });
  const searchButton = screen.getByRole('button', { name: /search/iu });

  await user.type(cityInput, 'Warsaw');
  await user.click(searchButton);

  expect(handleSearch).toHaveBeenCalledTimes(1);
  expect(handleSearch).toHaveBeenCalledWith({
    city: 'Warsaw',
    units: 'metric',
  });
});
test('calls onSearch with imperial units when selected', async () => {
  const user = userEvent.setup();
  const handleSearch = vi.fn();

  render(<SearchBar onSearch={handleSearch} />);
  const cityInput = screen.getByRole('textbox', { name: /city name/iu });
  const unitsSelect = screen.getByRole('combobox', { name: /temperature units/iu });
  const searchButton = screen.getByRole('button', { name: /search/iu });

  await user.type(cityInput, 'Warsaw');
  await user.selectOptions(unitsSelect, 'imperial');
  await user.click(searchButton);

  expect(handleSearch).toHaveBeenCalledTimes(1);
  expect(handleSearch).toHaveBeenCalledWith({
    city: 'Warsaw',
    units: 'imperial',
  });
});
test('trims spaces from city name', async () => {
  const user = userEvent.setup();
  const handleSearch = vi.fn();

  render(<SearchBar onSearch={handleSearch} />);
  const cityInput = screen.getByRole('textbox', { name: /city name/iu });
  const searchButton = screen.getByRole('button', { name: /search/iu });

  await user.type(cityInput, ' Warsaw ');
  await user.click(searchButton);

  expect(handleSearch).toHaveBeenCalledTimes(1);
  expect(handleSearch).toHaveBeenCalledWith({
    city: 'Warsaw',
    units: 'metric',
  });
});
test('does not call onSearch when city name is empty', async () => {
  const user = userEvent.setup();
  const handleSearch = vi.fn();

  render(<SearchBar onSearch={handleSearch} />);
  const searchButton = screen.getByRole('button', { name: /search/iu });
  await user.click(searchButton);
  expect(handleSearch).not.toHaveBeenCalled();

  const cityInput = screen.getByRole('textbox', { name: /city name/iu });
  expect(cityInput).toBeInvalid();
});
