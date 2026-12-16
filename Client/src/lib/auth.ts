const KEY = 'todo.token';

export function getToken(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string) {
  try {
    localStorage.setItem(KEY, token);
  } catch {
    // storage diblokir: user perlu login ulang setelah refresh
  }
}

export function clearToken() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // abaikan
  }
}
