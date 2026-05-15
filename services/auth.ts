const API = 'http://127.0.0.1:8000';

export interface AuthData {
  token: string;
  username: string;
  user_id: number;
}

export async function login(username: string, password: string): Promise<AuthData> {
  const res = await fetch(`${API}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || 'Ошибка входа');
  }
  return res.json();
}

export async function register(username: string, password: string): Promise<AuthData> {
  const res = await fetch(`${API}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || 'Ошибка регистрации');
  }
  return res.json();
}
