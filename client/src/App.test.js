import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from './App';
import api from './api';

// Stands in for the server. Each test lists the replies it needs, e.g.
// { 'get /news/feed': [200, { articles: [] }] }
const fakeServer = (replies) => {
  api.defaults.adapter = async (config) => {
    const [status, data] = replies[`${config.method} ${config.url}`];
    const response = { status, data, config, headers: {} };
    if (status >= 400) {
      throw Object.assign(new Error(`Request failed: ${status}`), { config, response });
    }
    return response;
  };
};

const openPage = (path) => {
  window.history.pushState({}, '', path);
  render(<App />);
};

const makeArticles = (count) =>
  Array.from({ length: count }, (_, i) => ({
    title: `Story ${i}`,
    description: '',
    url: `https://example.com/${i}`,
    image: null,
    source: 'Example',
  }));

const user = { name: 'Asha', email: 'asha@example.com', selectedGenres: ['Sports'] };

beforeEach(() => {
  localStorage.clear();
  // Failed requests are logged on purpose; keep the test output readable.
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => jest.restoreAllMocks());

test('shows the login screen by default', () => {
  openPage('/');
  expect(screen.getByText(/login to your account/i)).toBeInTheDocument();
});

test('a wrong password shows an error and does not log in', async () => {
  fakeServer({ 'post /user/login': [401, { message: 'Wrong email or password' }] });
  openPage('/Login');
  fireEvent.click(screen.getByRole('button', { name: 'Login' }));

  expect(await screen.findByText('Wrong email or password')).toBeInTheDocument();
  expect(screen.queryByText('Logout')).not.toBeInTheDocument();
});

test('new users are sent to the login page', async () => {
  fakeServer({ 'post /user/register': [201, { message: 'successful' }] });
  openPage('/Register');
  const type = (placeholder, value) =>
    fireEvent.change(screen.getByPlaceholderText(placeholder), { target: { value } });
  type('Full Name', user.name);
  type('Email', user.email);
  type('Password', 'password1');
  fireEvent.click(screen.getByLabelText('Sports'));
  fireEvent.click(screen.getByRole('button', { name: 'Register' }));

  expect(await screen.findByText(/registration successful/i)).toBeInTheDocument();
  expect(screen.getByText(/login to your account/i)).toBeInTheDocument();
});

test('a saved token keeps the user logged in after a refresh, until they log out', async () => {
  localStorage.setItem('token', 'saved-token');
  fakeServer({ 'get /user/me': [200, { user }] });
  openPage('/profile');

  expect(await screen.findByDisplayValue(user.email)).toBeInTheDocument();
  fireEvent.click(screen.getByText('Logout'));
  expect(await screen.findByText(/login to your account/i)).toBeInTheDocument();
  expect(localStorage.getItem('token')).toBeNull();
});

test('an expired token sends the user to the login page', async () => {
  localStorage.setItem('token', 'expired-token');
  fakeServer({ 'get /user/me': [401, { message: 'Please log in' }] });
  openPage('/news');

  expect(await screen.findByText(/login to your account/i)).toBeInTheDocument();
  expect(localStorage.getItem('token')).toBeNull();
});

test('adding and deleting genres updates the profile page', async () => {
  localStorage.setItem('token', 'saved-token');
  fakeServer({
    'get /user/me': [200, { user }],
    'put /user/addgenre': [200, {}],
    'put /user/deletegenre': [200, {}],
  });
  openPage('/profile');

  fireEvent.click(await screen.findByText('Add Genre'));
  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'Music' } });
  fireEvent.click(screen.getByRole('button', { name: 'Add' }));
  await waitFor(() => expect(screen.getAllByText('Delete')).toHaveLength(2));
  expect(screen.getByText('Music')).toBeInTheDocument();

  fireEvent.click(screen.getAllByText('Delete')[0]);
  await waitFor(() => expect(screen.getAllByText('Delete')).toHaveLength(1));
  expect(screen.queryByText('Sports')).not.toBeInTheDocument();
});

test('news is split into pages and stops at the last one', async () => {
  fakeServer({ 'get /news/headlines': [200, { articles: makeArticles(25) }] });
  openPage('/All');

  expect(await screen.findAllByText('Read More')).toHaveLength(21);
  fireEvent.click(screen.getByRole('button', { name: /next/i }));
  expect(screen.getAllByText('Read More')).toHaveLength(4);
  expect(screen.getByRole('button', { name: /next/i })).toBeDisabled();
});

test('a failed news request shows an error instead of loading forever', async () => {
  fakeServer({ 'get /news/headlines': [502, { message: 'Could not load news.' }] });
  openPage('/All');

  expect(await screen.findByText('Could not load news.')).toBeInTheDocument();
  expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
});
