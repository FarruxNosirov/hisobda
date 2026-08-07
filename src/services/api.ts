import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Backend manzili. Development paytida real qurilmada test qilsangiz
 * kompyuteringizning lokal IP'sini yozing (masalan http://192.168.1.5:5000).
 * Simulatorda http://localhost:5000 ishlaydi.
 * Production'da Railway (yoki boshqa hosting) manzili qo'yiladi.
 */
export const BASE_URL = 'http://localhost:5000';

const TOKEN_KEY = 'hisobda_auth_token_v1';

// ─── Token boshqaruvi ────────────────────────────────────────────────────────
// syncManager.getAuthToken() sinxron chaqiriladi, shuning uchun tokenni
// xotirada ham keshlab turamiz (AsyncStorage bilan bir vaqtda yangilanadi).

let cachedToken: string | null = null;
let tokenLoaded = false;

export async function loadTokenFromStorage(): Promise<string | null> {
  if (!tokenLoaded) {
    cachedToken = await AsyncStorage.getItem(TOKEN_KEY);
    tokenLoaded = true;
  }
  return cachedToken;
}

export async function saveToken(token: string): Promise<void> {
  cachedToken = token;
  tokenLoaded = true;
  await AsyncStorage.setItem(TOKEN_KEY, token);
}

export async function removeToken(): Promise<void> {
  cachedToken = null;
  tokenLoaded = true;
  await AsyncStorage.removeItem(TOKEN_KEY);
}

/** Faqat xotiradagi keshdan o'qiydi — sync komponentlar uchun (sinxron). */
export function getCachedToken(): string | null {
  return cachedToken;
}

export async function getToken(): Promise<string | null> {
  return loadTokenFromStorage();
}

// ─── Asosiy so'rov funksiyasi ─────────────────────────────────────────────────

const TIMEOUT_MS = 10_000;

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = await getToken();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      ...options,
      signal: controller.signal as any,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers ?? {}),
      },
    });

    const data: any = await res.json().catch(() => null);
    if (!res.ok) {
      throw new ApiError(data?.message ?? 'Server xatosi', res.status);
    }
    return data as T;
  } catch (e: any) {
    if (e?.name === 'AbortError') {
      throw new ApiError("Server bilan aloqa yo'q (timeout)", 0);
    }
    if (!(e instanceof ApiError)) {
      throw new ApiError(e?.message ?? 'Tarmoq xatosi', 0);
    }
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

/** status 0 = tarmoq muammosi (qayta urinish mumkin), 4xx/5xx = server javobi */
export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function isNetworkError(e: unknown): boolean {
  return e instanceof ApiError && e.status === 0;
}

// ─── Auth API ────────────────────────────────────────────────────────────────

export interface AuthUser {
  id: string;
  phone: string;
  firstName: string;
  familyName: string | null;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export async function apiRegister(
  phone: string,
  password: string,
  firstName: string,
  familyName?: string,
): Promise<AuthResponse> {
  return request<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ phone, password, firstName, familyName }),
  });
}

export async function apiLogin(phone: string, password: string): Promise<AuthResponse> {
  return request<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ phone, password }),
  });
}

export async function apiGetProfile(): Promise<AuthUser & { createdAt: string }> {
  return request('/api/users/profile');
}

// ─── Pull-sync (yangi qurilmada login qilganda) ──────────────────────────────

export interface ApiTransaction {
  uuid: string;
  type: string;
  categoryId: string;
  categoryName: string;
  amount: number;
  note: string;
  date: string;
  createdAt: string;
}

export async function apiGetTransactions(): Promise<ApiTransaction[]> {
  return request<ApiTransaction[]>('/api/transactions');
}

export interface ApiSaving {
  uuid: string;
  amount: number;
  fromMonth: string;
  note: string;
  createdAt: string;
}

export async function apiGetSavings(): Promise<ApiSaving[]> {
  return request<ApiSaving[]>('/api/savings');
}
