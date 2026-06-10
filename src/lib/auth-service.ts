/**
 * Authentication service
 * Handles login, register, logout, token refresh, and current user retrieval.
 * Token is stored in:
 *  - localStorage (key: 'geofence_token') — for client-side access
 *  - cookie (name: 'geofence_token') — for server-side proxy route protection
 * Requirements: 1.1, 1.2, 1.6, 18.1, 18.4
 */

import apiClient from "./api-client";
import { authenticateTestAccount, getTestUserFromToken } from "./test-accounts";
import type {
  IdentifiantsConnexion,
  ReponseAuthentification,
  RequeteInscriptionParticulier,
  RequeteInscriptionPlateforme,
  RequeteRenvoiVerification,
  ReponseVerificationEmail,
  Utilisateur,
} from "@/types/auth";
import type { ErreurApi } from "@/types/api";

// ---------------------------------------------------------------------------
// Token storage helpers
// ---------------------------------------------------------------------------

const TOKEN_KEY = "geofence_token";

// ---------------------------------------------------------------------------
// Cookie helpers (used by the server-side proxy for route protection)
// ---------------------------------------------------------------------------

/** Max-age for the auth cookie: 7 days in seconds. */
const COOKIE_MAX_AGE = 7 * 24 * 60 * 60;

function setCookie(name: string, value: string): void {
  if (typeof document === "undefined") return;
  // SameSite=Lax is safe for same-origin navigation; Secure is set in production.
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=${encodeURIComponent(value)}; Max-Age=${COOKIE_MAX_AGE}; Path=/; SameSite=Lax${secure}`;
}

function deleteCookie(name: string): void {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax`;
}

// ---------------------------------------------------------------------------
// Token storage helpers
// ---------------------------------------------------------------------------

export const tokenStorage = {
  get(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(TOKEN_KEY);
  },

  /**
   * Persist the token in both localStorage (client reads) and a cookie
   * (server-side proxy reads for route protection).
   */
  set(token: string): void {
    if (typeof window === "undefined") return;
    localStorage.setItem(TOKEN_KEY, token);
    setCookie(TOKEN_KEY, token);
  },

  remove(): void {
    if (typeof window === "undefined") return;
    localStorage.removeItem(TOKEN_KEY);
    deleteCookie(TOKEN_KEY);
  },
};

// ---------------------------------------------------------------------------
// Error normalisation
// ---------------------------------------------------------------------------

function normaliserErreur(err: unknown): ErreurApi {
  // The api-client already transforms errors into ApiError / ErreurApi shape
  if (err && typeof err === "object") {
    const e = err as Record<string, unknown>;
    return {
      message:
        typeof e.message === "string"
          ? e.message
          : "Une erreur inattendue s'est produite.",
      code: typeof e.code === "string" ? e.code : undefined,
      statut: typeof e.status === "number" ? e.status : undefined,
      details: e.details as ErreurApi["details"],
    };
  }
  return { message: "Une erreur inattendue s'est produite." };
}

// ---------------------------------------------------------------------------
// Auth service
// ---------------------------------------------------------------------------

const authService = {
  /**
   * Authenticate a user with email and password.
   * Stores the returned JWT in localStorage on success.
   */
  async login(
    credentials: IdentifiantsConnexion,
  ): Promise<ReponseAuthentification> {
    const testAuth = authenticateTestAccount(credentials);
    if (testAuth) {
      tokenStorage.set(testAuth.token);
      return testAuth;
    }

    try {
      const response = await apiClient.post<ReponseAuthentification>(
        "/auth/login",
        credentials,
      );
      const data = response.data;
      tokenStorage.set(data.token);
      return data;
    } catch (err) {
      throw normaliserErreur(err);
    }
  },

  /**
   * Register a new individual or plateforme account.
   * Stores the returned JWT in localStorage on success.
   */
  /**
   * Register a new account. Does not persist the token — email verification
   * is required before the user can sign in.
   */
  async register(
    data: RequeteInscriptionParticulier | RequeteInscriptionPlateforme,
  ): Promise<ReponseAuthentification> {
    try {
      const response = await apiClient.post<ReponseAuthentification>(
        "/auth/register",
        data,
      );
      return response.data;
    } catch (err) {
      throw normaliserErreur(err);
    }
  },

  /** Verify email address using the token from the confirmation link. */
  async verifyEmail(token: string): Promise<ReponseVerificationEmail> {
    try {
      const response = await apiClient.post<ReponseVerificationEmail>(
        "/auth/verify-email",
        { token },
      );
      return response.data;
    } catch (err) {
      throw normaliserErreur(err);
    }
  },

  /** Resend the verification email to the given address. */
  async resendVerificationEmail(
    data: RequeteRenvoiVerification,
  ): Promise<ReponseVerificationEmail> {
    try {
      const response = await apiClient.post<ReponseVerificationEmail>(
        "/auth/resend-verification",
        data,
      );
      return response.data;
    } catch (err) {
      throw normaliserErreur(err);
    }
  },

  /**
   * Log out the current user.
   * Notifies the backend and removes the token from localStorage.
   */
  async logout(): Promise<void> {
    try {
      await apiClient.post("/auth/logout");
    } catch {
      // Best-effort: always clear local state even if the request fails
    } finally {
      tokenStorage.remove();
    }
  },

  /**
   * Refresh the current JWT.
   * Replaces the stored token with the new one on success.
   */
  async refreshToken(): Promise<ReponseAuthentification> {
    try {
      const response =
        await apiClient.post<ReponseAuthentification>("/auth/refresh");
      const data = response.data;
      tokenStorage.set(data.token);
      return data;
    } catch (err) {
      // If refresh fails, clear the stale token
      tokenStorage.remove();
      throw normaliserErreur(err);
    }
  },

  /**
   * Exchanges a SuperAdmin magic-link token for a JWT session.
   * The token comes from the `?token=` query parameter on /admin-access.
   */
  async validerLienAdmin(token: string): Promise<ReponseAuthentification> {
    try {
      const response = await apiClient.post<ReponseAuthentification>(
        "/auth/admin-access",
        { token },
      );
      return response.data;
    } catch (err) {
      throw normaliserErreur(err);
    }
  },

  /**
   * Fetch the currently authenticated user's profile.
   */
  async getCurrentUser(): Promise<Utilisateur> {
    const token = tokenStorage.get();
    if (token) {
      const testUser = getTestUserFromToken(token);
      if (testUser) return testUser;
    }

    try {
      const response = await apiClient.get<Utilisateur>("/auth/me");
      return response.data;
    } catch (err) {
      throw normaliserErreur(err);
    }
  },
};

export default authService;
