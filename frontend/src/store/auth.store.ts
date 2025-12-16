import { create } from "zustand";

type User = { id: number; name: string; email: string } | null;

type AuthState = {
  user: User;
  token: string | null;
  login: (u: NonNullable<User>, t: string) => void;
  logout: () => void;
};

const STORAGE_KEY = "auth";

const loadStoredAuth = (): { user: User; token: string | null } => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { user: null, token: null };
    const parsed = JSON.parse(raw) as { user: User; token: string | null };
    return parsed;
  } catch {
    return { user: null, token: null };
  }
};

export const useAuthStore = create<AuthState>((set) => {
  const initial = loadStoredAuth();

  return {
    user: initial.user,
    token: initial.token,
    login: (user, token) => {
      set({ user, token });
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ user, token }));
    },
    logout: () => {
      set({ user: null, token: null });
      localStorage.removeItem(STORAGE_KEY);
    },
  };
});
