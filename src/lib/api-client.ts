/**
 * Axios API client
 *
 * Features:
 *  - Attaches JWT from localStorage to every request
 *  - On 401: attempts a single token refresh, then retries the original request
 *  - On 5xx / network errors: exponential backoff retry (up to 3 times)
 *  - Normalises errors into a structured ApiError object
 *
 * Requirements: 1.6, 18.1, 18.4, 19.4
 */

import { tr } from "@/i18n/tr";
import { LOCALE_STORAGE_KEY } from "@/i18n";
import axios, {
  AxiosError,
  AxiosInstance,
  InternalAxiosRequestConfig,
} from "axios";

// ---------------------------------------------------------------------------
// Public error type (re-exported for consumers)
// ---------------------------------------------------------------------------

export interface ApiError {
  message: string;
  code?: string;
  status?: number;
  details?: Record<string, unknown>;
}

// ---------------------------------------------------------------------------
// Internal flag added to request configs
// ---------------------------------------------------------------------------

interface RetryConfig extends InternalAxiosRequestConfig {
  _retryCount?: number;
  _isRefreshRetry?: boolean;
}

// ---------------------------------------------------------------------------
// Mock mode
// ---------------------------------------------------------------------------

/**
 * When NEXT_PUBLIC_USE_MOCKS=true, requests are short-circuited before they
 * reach the network. Each service catches the resulting error and returns its
 * local mock data instantly — no CORS errors, no latency, no retries.
 * Set to false (or remove the env var) once the backend is available.
 */
export const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS === "true";

/** Thrown to abort a request in mock mode; services fall back to mock data. */
export class MockModeError extends Error {
  constructor() {
    super(tr("Mode mock actif — données fictives utilisées (aucun appel réseau)."));
    this.name = "MockModeError";
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const TOKEN_KEY = "geofence_token";

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

function setToken(token: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_KEY, token);
}

function removeToken(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
}

// ---------------------------------------------------------------------------
// Axios instance
// ---------------------------------------------------------------------------

const apiClient: AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "https://api.geofence.local/v1",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// ---------------------------------------------------------------------------
// Request interceptor — attach JWT
// ---------------------------------------------------------------------------

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Mock mode: abort before any network call so the service's catch block
    // returns its local mock data immediately.
    if (USE_MOCKS) {
      return Promise.reject(new MockModeError());
    }
    const token = getToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Langue choisie dans l'application, prioritaire sur celle du navigateur
    const locale = typeof window === "undefined" ? null : localStorage.getItem(LOCALE_STORAGE_KEY);
    if (locale) config.headers.set("Accept-Language", locale);
    return config;
  },
  (error) => Promise.reject(error)
);

// ---------------------------------------------------------------------------
// Response interceptor — error handling, token refresh, and retry
// ---------------------------------------------------------------------------

// Track whether a refresh is already in flight to avoid concurrent refreshes
let isRefreshing = false;
let refreshSubscribers: Array<(token: string | null) => void> = [];

function subscribeTokenRefresh(callback: (token: string | null) => void) {
  refreshSubscribers.push(callback);
}

/** `null` : le rafraîchissement a échoué, les requêtes en attente sont rejetées. */
function notifyRefreshSubscribers(newToken: string | null) {
  refreshSubscribers.forEach((cb) => cb(newToken));
  refreshSubscribers = [];
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetryConfig | undefined;

    // ---- Build a structured error object ----------------------------------
    // Une vraie `Error` : les écrans affichent `err.message` après `instanceof Error`.
    const apiError: ApiError = Object.assign(
      new Error(tr("Une erreur inattendue s'est produite.")),
      { status: error.response?.status },
    );

    if (error.response?.data && typeof error.response.data === "object") {
      const data = error.response.data as Record<string, unknown>;
      if (typeof data.message === "string") apiError.message = data.message;
      if (typeof data.code === "string") apiError.code = data.code;
      if (data.details && typeof data.details === "object") {
        apiError.details = data.details as Record<string, unknown>;
      }
    } else if (error.request) {
      apiError.message =
        tr("Aucune réponse reçue du serveur. Vérifiez votre connexion réseau.");
    } else {
      apiError.message = error.message;
    }

    // ---- 401 → attempt token refresh, then retry --------------------------
    // Skip token refresh for auth routes (login, register, etc.) where 401
    // is expected for invalid credentials
    const authRoutes = ['/auth/login', '/auth/register', '/auth/verify-email', '/auth/mot-de-passe-oublie', '/auth/reinitialiser-mot-de-passe'];
    const isAuthRoute = config?.url && authRoutes.some(route => config.url?.includes(route));

    if (
      error.response?.status === 401 &&
      config &&
      !config._isRefreshRetry &&
      !isAuthRoute
    ) {
      if (!isRefreshing) {
        isRefreshing = true;

        try {
          // Call the refresh endpoint directly (no interceptor loop)
          const refreshResponse = await axios.post<{ token: string; utilisateur: unknown; tokenExpireAt: string }>(
            `${apiClient.defaults.baseURL}/auth/refresh`,
            {},
            {
              headers: {
                Authorization: `Bearer ${getToken()}`,
                "Content-Type": "application/json",
              },
            }
          );

          const newToken = refreshResponse.data.token;
          setToken(newToken);
          notifyRefreshSubscribers(newToken);
          // Cette requête n'est pas dans la file : elle est rejouée directement.
          config._isRefreshRetry = true;
          return apiClient(config);
        } catch (refreshError) {
          // La requête rejouée a pu échouer pour une autre raison : la session reste valide.
          if (config._isRefreshRetry) return Promise.reject(refreshError);
          removeToken();
          notifyRefreshSubscribers(null);
          // Session fermée côté serveur. `/auth/me` est exclu : au démarrage, ProtectedRoute
          // redirige lui-même, et les pages publiques doivent rester accessibles.
          if (!config.url?.includes("/auth/me")) window.location.assign("/login");
          return Promise.reject(apiError);
        } finally {
          isRefreshing = false;
        }
      }

      // Queue this request until the refresh completes
      return new Promise((resolve, reject) => {
        subscribeTokenRefresh((newToken) => {
          if (!newToken || !config.headers) return reject(apiError);
          config.headers.Authorization = `Bearer ${newToken}`;
          config._isRefreshRetry = true;
          resolve(apiClient(config));
        });
      });
    }

    // ---- Server 5xx → exponential backoff retry ---------------------------
    // Network errors (no response, e.g. backend unavailable / CORS) are NOT
    // retried: retrying only delayed the mock fallback by ~14s (2+4+8s).
    const maxRetries = 3;
    const isRetryable =
      !!error.response &&
      error.response.status >= 500 &&
      apiError.code !== "MAINTENANCE" &&
      error.response.status <= 599;

    if (config && isRetryable) {
      config._retryCount = config._retryCount ?? 0;

      if (config._retryCount < maxRetries) {
        config._retryCount += 1;
        const backoffDelay = Math.pow(2, config._retryCount) * 1000;
        await delay(backoffDelay);
        return apiClient(config);
      }
    }

    return Promise.reject(apiError);
  }
);

export default apiClient;
