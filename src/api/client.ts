// src/api/client.ts
const BASE_URL = '/api';

const ACCESS_KEY = 'access_token';
const REFRESH_KEY = 'refresh_token';

export const tokenStore = {
  get access() { return localStorage.getItem(ACCESS_KEY); },
  get refresh() { return localStorage.getItem(REFRESH_KEY); },
  set(access: string, refresh: string) {
    localStorage.setItem(ACCESS_KEY, access);
    localStorage.setItem(REFRESH_KEY, refresh);
  },
  clear() {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) { super(message); this.status = status; }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  auth?: boolean;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, auth = false, headers, ...rest } = options;

  const finalHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(headers as Record<string, string> | undefined),
  };

  if (auth && tokenStore.access) {
    finalHeaders.Authorization = `Bearer ${tokenStore.access}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...rest,
    headers: finalHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const data = await res.json();
      detail = data.detail ?? detail;
    } catch { /* ignore */ }
    throw new ApiError(res.status, detail);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

// ---------- Типы ----------
export interface TokenResponse { access_token: string; refresh_token: string; token_type: string; }
export interface UserOut { id: number; username: string; role: string; }
export interface Ingredient { id: number; name: string; calories: number; protein: number; fat: number; carbs: number; }
export interface DishIngredient { ingredient_id: number; name: string; grams: number; }
export interface Nutrition { calories: number; protein: number; fat: number; carbs: number; }

export interface Dish {
  id: number;
  name: string;
  description: string;
  status: 'pending' | 'approved' | 'rejected';
  category: string;
  image_url: string | null;
  recipe_text: string;
  author_id: number | null;
  author_name: string | null;
  ingredients: DishIngredient[];
  nutrition: Nutrition;
}

export interface DishPayload {
  name: string;
  description: string;
  category: string;
  image_url?: string | null;
  recipe_text: string;
  ingredients: { ingredient_id: number; grams: number }[];
}

export interface AdminUser { id: number; username: string; role: string; }

// ---------- API ----------
export const api = {
  // AUTH
  register: (username: string, password: string) => request<any>('/auth/register', { method: 'POST', body: { username, password } }),
  login: (username: string, password: string) => request<any>('/auth/login', { method: 'POST', body: { username, password } }),
  me: () => request<UserOut>('/auth/me', { auth: true }),

  // INGREDIENTS
  ingredients: (search?: string) => request<Ingredient[]>(`/ingredients${search ? `?search=${encodeURIComponent(search)}` : ''}`),

  // DISHES
  dishes: (limit = 50, offset = 0, search?: string, category?: string) => {
    let url = `/dishes?limit=${limit}&offset=${offset}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    if (category && category !== 'Все') url += `&category=${encodeURIComponent(category)}`;
    return request<Dish[]>(url);
  },
  createDish: (payload: DishPayload) => request<Dish>('/dishes', { method: 'POST', body: payload, auth: true }),
  myDishes: () => request<Dish[]>('/dishes/my', { auth: true }),
  updateDish: (id: number, payload: DishPayload) => request<Dish>(`/dishes/${id}`, { method: 'PUT', body: payload, auth: true }),
  deleteDish: (id: number) => request<any>(`/dishes/${id}`, { method: 'DELETE', auth: true }),

  // ADMIN
  adminGetDishes: () => request<Dish[]>('/admin/dishes', { auth: true }),
  adminDeleteDish: (id: number) => request<any>(`/admin/dishes/${id}`, { method: 'DELETE', auth: true }),
  adminGetUsers: () => request<AdminUser[]>('/admin/users', { auth: true }),
  adminDeleteUser: (id: number) => request<any>(`/admin/users/${id}`, { method: 'DELETE', auth: true }),

  // FAVORITES
  addFavorite: (dishId: number) => request<any>(`/favorites/${dishId}`, { method: 'POST', auth: true }),
  removeFavorite: (dishId: number) => request<any>(`/favorites/${dishId}`, { method: 'DELETE', auth: true }),
  getFavorites: () => request<Dish[]>('/favorites', { auth: true }),

  // AI CHAT
  chatSuggest: (query: string) => request<{ answer: string }>('/chat/suggest', { method: 'POST', body: { query } }),
};