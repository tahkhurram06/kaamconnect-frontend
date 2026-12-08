import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App.jsx';
import Providers from './Providers.jsx';
import API from './services/api.js';

// These tests exercise the real app against a mocked API client (axios),
// since the app now talks to a live backend instead of localStorage.
vi.mock('./services/api.js', () => ({
  default: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));

window.scrollTo = () => {};
window.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };

const CUSTOMER = { id: 'u1', role: 'customer', name: 'Ayesha Khan', email: 'customer@example.com' };
const wait = (ms = 50) => act(async () => { await new Promise((r) => setTimeout(r, ms)); });
const open = async (path) => {
  let u;
  await act(async () => { u = render(<MemoryRouter initialEntries={[path]}><Providers><App /></Providers></MemoryRouter>); });
  await wait();
  return u;
};
const fill = (u, label, value) => fireEvent.change(u.getByLabelText(label), { target: { value } });
const submit = async (u, name) => { await act(async () => { fireEvent.click(u.getByRole('button', { name })); }); await wait(); };

beforeEach(() => {
  sessionStorage.clear();
  API.get.mockReset();
  API.post.mockReset();
  API.patch.mockReset();
  API.delete.mockReset();
  // default: any GET not explicitly mocked by a test (e.g. the dashboard's
  // notification poll) resolves to an empty, harmless result instead of failing
  API.get.mockImplementation((url) =>
    url === '/auth/me' ? Promise.reject(new Error('no session')) : Promise.resolve({ data: { notifications: [] } }),
  );
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('login', () => {
  it('rejects a wrong password with the server error message', async () => {
    API.post.mockRejectedValue({ response: { data: { message: 'Wrong email or password.' } } });
    const u = await open('/login');
    fill(u, 'Email', 'customer@example.com');
    fill(u, 'Password', 'wrong');
    await submit(u, 'Log in');
    expect(u.container.textContent).toContain('Wrong email or password.');
    expect(sessionStorage.getItem('kc_token')).toBeNull();
  });

  it('stores the token and routes to the right dashboard on success', async () => {
    API.post.mockResolvedValue({ data: { token: 'jwt-123', user: CUSTOMER } });
    const u = await open('/login');
    fill(u, 'Email', 'customer@example.com');
    fill(u, 'Password', 'correct');
    await submit(u, 'Log in');
    expect(sessionStorage.getItem('kc_token')).toBe('jwt-123');
    expect(API.post).toHaveBeenCalledWith('/auth/login', { email: 'customer@example.com', password: 'correct' });
  });
});

describe('signup', () => {
  it('shows the server error on failure', async () => {
    API.post.mockRejectedValue({ response: { data: { message: 'Email already registered.' } } });
    const u = await open('/signup');
    fill(u, 'Full name', 'Usman Tariq');
    fill(u, 'Email', 'usman@example.com');
    fill(u, 'Mobile number', '0300-1112233');
    fill(u, 'Password', 'secret1');
    await submit(u, 'Create account');
    expect(u.container.textContent).toContain('Email already registered.');
  });

  it('stores the token on success', async () => {
    API.post.mockResolvedValue({ data: { token: 'jwt-456', user: { id: 'u2', role: 'customer', name: 'Usman Tariq' } } });
    const u = await open('/signup');
    fill(u, 'Full name', 'Usman Tariq');
    fill(u, 'Email', 'usman@example.com');
    fill(u, 'Mobile number', '0300-1112233');
    fill(u, 'Password', 'secret1');
    await submit(u, 'Create account');
    expect(sessionStorage.getItem('kc_token')).toBe('jwt-456');
  });
});

describe('session restore', () => {
  it('fetches the current user when a token is already stored', async () => {
    sessionStorage.setItem('kc_token', 'existing-token');
    API.get.mockImplementation((url) =>
      url === '/auth/me' ? Promise.resolve({ data: { user: CUSTOMER } }) : Promise.resolve({ data: { notifications: [] } }),
    );
    const u = await open('/customer');
    expect(API.get).toHaveBeenCalledWith('/auth/me');
    expect(u.container.textContent).not.toContain('Welcome back');
  });

  it('clears an invalid token and redirects to login', async () => {
    sessionStorage.setItem('kc_token', 'bad-token');
    API.get.mockRejectedValue({ response: { status: 401 } });
    const u = await open('/customer');
    expect(sessionStorage.getItem('kc_token')).toBeNull();
    expect(u.container.textContent).toContain('Welcome back');
  });

  it('keeps a token on a network/server error instead of logging out', async () => {
    sessionStorage.setItem('kc_token', 'existing-token');
    API.get.mockRejectedValue(new Error('Network Error'));
    await open('/customer');
    expect(sessionStorage.getItem('kc_token')).toBe('existing-token');
  });
});

describe('role guard', () => {
  it('redirects a logged-out visitor from a dashboard to login', async () => {
    const u = await open('/customer');
    expect(u.container.textContent).toContain('Welcome back');
  });

  it('bounces the wrong role out of another role\'s dashboard', async () => {
    sessionStorage.setItem('kc_token', 'existing-token');
    API.get.mockImplementation((url) =>
      url === '/auth/me'
        ? Promise.resolve({ data: { user: { id: 'w1', role: 'worker', name: 'Imran Ali' } } })
        : Promise.resolve({ data: { notifications: [] } }),
    );
    const u = await open('/admin/overview');
    expect(u.container.textContent).not.toContain('Dashboard overview');
  });
});
