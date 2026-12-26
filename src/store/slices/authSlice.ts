/**
 * Authentication Redux slice
 * State, synchronous reducers, and async thunks for auth operations.
 * Requirements: 1.1, 1.2, 1.6, 18.1, 18.4
 */

import { tr } from "@/i18n/tr";
import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import authService, { tokenStorage } from "@/lib/auth-service";
import type {
  EtatAuthentification,
  IdentifiantsConnexion,
  RequeteInscriptionParticulier,
  RequeteInscriptionPlateforme,
  Utilisateur,
  ReponseAuthentification,
} from "@/types/auth";
import type { ErreurApi } from "@/types/api";

// ---------------------------------------------------------------------------
// Initial state
// ---------------------------------------------------------------------------

const initialState: EtatAuthentification = {
  utilisateur: null,
  token: null,
  estAuthentifie: false,
  estEnChargement: false,
  erreur: null,
};

// ---------------------------------------------------------------------------
// Async thunks
// ---------------------------------------------------------------------------

/** Log in with email + password. */
export const loginThunk = createAsyncThunk<
  ReponseAuthentification,
  IdentifiantsConnexion,
  { rejectValue: ErreurApi }
>("auth/login", async (credentials, { rejectWithValue }) => {
  try {
    return await authService.login(credentials);
  } catch (err) {
    return rejectWithValue(err as ErreurApi);
  }
});

/** Register a new individual or plateforme account. */
export const registerThunk = createAsyncThunk<
  ReponseAuthentification,
  RequeteInscriptionParticulier | RequeteInscriptionPlateforme,
  { rejectValue: ErreurApi }
>("auth/register", async (data, { rejectWithValue }) => {
  try {
    return await authService.register(data);
  } catch (err) {
    return rejectWithValue(err as ErreurApi);
  }
});

/** Log out the current user. */
export const logoutThunk = createAsyncThunk<void, void, { rejectValue: ErreurApi }>(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      await authService.logout();
    } catch (err) {
      return rejectWithValue(err as ErreurApi);
    }
  }
);

/** Refresh the JWT token. */
export const refreshTokenThunk = createAsyncThunk<
  ReponseAuthentification,
  void,
  { rejectValue: ErreurApi }
>("auth/refreshToken", async (_, { rejectWithValue }) => {
  try {
    return await authService.refreshToken();
  } catch (err) {
    return rejectWithValue(err as ErreurApi);
  }
});

/** Fetch the current user's profile. */
export const getCurrentUserThunk = createAsyncThunk<
  Utilisateur,
  void,
  { rejectValue: ErreurApi }
>("auth/getCurrentUser", async (_, { rejectWithValue }) => {
  try {
    return await authService.getCurrentUser();
  } catch (err) {
    return rejectWithValue(err as ErreurApi);
  }
});

/** Restore session from stored JWT on app boot. */
export const initializeAuthThunk = createAsyncThunk<
  { utilisateur: Utilisateur; token: string } | null,
  void,
  { rejectValue: ErreurApi }
>("auth/initialize", async (_, { rejectWithValue }) => {
  const token = tokenStorage.get();
  if (!token) {
    return null;
  }
  try {
    const utilisateur = await authService.getCurrentUser();
    return { utilisateur, token };
  } catch (err) {
    tokenStorage.remove();
    return rejectWithValue(err as ErreurApi);
  }
});

// ---------------------------------------------------------------------------
// Slice
// ---------------------------------------------------------------------------

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    /** Manually set credentials (e.g. on app boot from stored token). */
    definirIdentifiants: (
      state,
      action: PayloadAction<{ utilisateur: Utilisateur; token: string }>
    ) => {
      state.utilisateur = action.payload.utilisateur;
      state.token = action.payload.token;
      state.estAuthentifie = true;
      state.erreur = null;
      if (typeof window !== "undefined") {
        localStorage.setItem("geofence_token", action.payload.token);
      }
    },

    /** Clear auth state (e.g. on forced logout or session expiry). */
    reinitialiserAuth: (state) => {
      state.utilisateur = null;
      state.token = null;
      state.estAuthentifie = false;
      state.erreur = null;
      if (typeof window !== "undefined") {
        localStorage.removeItem("geofence_token");
      }
    },

    /** Clear any stored error message. */
    effacerErreur: (state) => {
      state.erreur = null;
    },

    /** Update user profile fields after edit. */
    mettreAJourUtilisateur: (state, action: PayloadAction<Utilisateur>) => {
      state.utilisateur = action.payload;
    },
  },
  extraReducers: (builder) => {
    // ---- loginThunk --------------------------------------------------------
    builder
      .addCase(loginThunk.pending, (state) => {
        state.estEnChargement = true;
        state.erreur = null;
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.estEnChargement = false;
        state.utilisateur = action.payload.utilisateur;
        state.token = action.payload.token;
        state.estAuthentifie = true;
        state.erreur = null;
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.estEnChargement = false;
        state.erreur = action.payload?.message ?? tr("Échec de la connexion.");
      });

    // ---- registerThunk -----------------------------------------------------
    builder
      .addCase(registerThunk.pending, (state) => {
        state.estEnChargement = true;
        state.erreur = null;
      })
      .addCase(registerThunk.fulfilled, (state) => {
        state.estEnChargement = false;
        state.erreur = null;
      })
      .addCase(registerThunk.rejected, (state, action) => {
        state.estEnChargement = false;
        state.erreur = action.payload?.message ?? tr("Échec de l'inscription.");
      });

    // ---- logoutThunk -------------------------------------------------------
    builder
      .addCase(logoutThunk.pending, (state) => {
        state.estEnChargement = true;
      })
      .addCase(logoutThunk.fulfilled, (state) => {
        state.estEnChargement = false;
        state.utilisateur = null;
        state.token = null;
        state.estAuthentifie = false;
        state.erreur = null;
      })
      .addCase(logoutThunk.rejected, (state) => {
        // Even on error, clear local auth state
        state.estEnChargement = false;
        state.utilisateur = null;
        state.token = null;
        state.estAuthentifie = false;
      });

    // ---- refreshTokenThunk -------------------------------------------------
    builder
      .addCase(refreshTokenThunk.fulfilled, (state, action) => {
        state.token = action.payload.token;
        state.utilisateur = action.payload.utilisateur;
        state.estAuthentifie = true;
      })
      .addCase(refreshTokenThunk.rejected, (state) => {
        // Refresh failed — force logout
        state.utilisateur = null;
        state.token = null;
        state.estAuthentifie = false;
      });

    // ---- getCurrentUserThunk -----------------------------------------------
    builder
      .addCase(getCurrentUserThunk.pending, (state) => {
        state.estEnChargement = true;
      })
      .addCase(getCurrentUserThunk.fulfilled, (state, action) => {
        state.estEnChargement = false;
        state.utilisateur = action.payload;
        state.token = tokenStorage.get();
        state.estAuthentifie = Boolean(state.token);
      })
      .addCase(getCurrentUserThunk.rejected, (state, action) => {
        state.estEnChargement = false;
        state.erreur = action.payload?.message ?? tr("Impossible de récupérer l'utilisateur.");
      });

    // ---- initializeAuthThunk -----------------------------------------------
    builder
      .addCase(initializeAuthThunk.pending, (state) => {
        state.estEnChargement = true;
      })
      .addCase(initializeAuthThunk.fulfilled, (state, action) => {
        state.estEnChargement = false;
        if (action.payload) {
          state.utilisateur = action.payload.utilisateur;
          state.token = action.payload.token;
          state.estAuthentifie = true;
        }
        state.erreur = null;
      })
      .addCase(initializeAuthThunk.rejected, (state) => {
        state.estEnChargement = false;
        state.utilisateur = null;
        state.token = null;
        state.estAuthentifie = false;
      });
  },
});

export const {
  definirIdentifiants,
  reinitialiserAuth,
  effacerErreur,
  mettreAJourUtilisateur,
} = authSlice.actions;

// Keep backward-compatible aliases for any existing code that imports the old names
export const setCredentials = definirIdentifiants;
export const logout = reinitialiserAuth;
export const setError = effacerErreur;

export default authSlice.reducer;
