const ADMIN_TOKEN_KEY = 'careeraura_admin_token';

export const storeAdminToken = (token: string) => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(ADMIN_TOKEN_KEY, token);
};

export const getStoredAdminToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(ADMIN_TOKEN_KEY);
};

export const clearAdminToken = () => {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(ADMIN_TOKEN_KEY);
};

export const hasAdminToken = (): boolean => {
  if (typeof window === 'undefined') return false;
  return !!window.localStorage.getItem(ADMIN_TOKEN_KEY);
};
