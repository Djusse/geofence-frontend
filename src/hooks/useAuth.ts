/**
 * useAuth — custom hook for authentication state and actions.
 *
 * Provides:
 *  - Auth state from Redux (utilisateur, token, estAuthentifie, estEnChargement, erreur)
 *  - Actions: login, logout, register
 *  - Helpers: isAuthenticated, hasRole, isSuperAdmin, isOrgAdmin, isParticulier
 *
 * Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6
 */

"use client";

import { useCallback } from "react";
import { useAppDispatch, useAppSelector } from "@/store";
import {
  loginThunk,
  logoutThunk,
  registerThunk,
  effacerErreur,
} from "@/store/slices/authSlice";
import { RoleUtilisateur } from "@/types/auth";
import type {
  IdentifiantsConnexion,
  RequeteInscriptionParticulier,
  RequeteInscriptionPlateforme,
} from "@/types/auth";

export function useAuth() {
  const dispatch = useAppDispatch();

  // ---- State selectors -----------------------------------------------------

  const utilisateur = useAppSelector((state) => state.auth.utilisateur);
  const token = useAppSelector((state) => state.auth.token);
  const estAuthentifie = useAppSelector((state) => state.auth.estAuthentifie);
  const estEnChargement = useAppSelector((state) => state.auth.estEnChargement);
  const erreur = useAppSelector((state) => state.auth.erreur);

  // ---- Actions -------------------------------------------------------------

  const login = useCallback(
    (credentials: IdentifiantsConnexion) => dispatch(loginThunk(credentials)),
    [dispatch]
  );

  const register = useCallback(
    (data: RequeteInscriptionParticulier | RequeteInscriptionPlateforme) =>
      dispatch(registerThunk(data)),
    [dispatch]
  );

  const logout = useCallback(() => dispatch(logoutThunk()), [dispatch]);

  const clearError = useCallback(() => dispatch(effacerErreur()), [dispatch]);

  // ---- Role helpers --------------------------------------------------------

  /** Returns true when the user has the given role. */
  const hasRole = useCallback(
    (role: RoleUtilisateur): boolean => utilisateur?.role === role,
    [utilisateur]
  );

  const isSuperAdmin = hasRole(RoleUtilisateur.SUPERADMIN);
  const isOrgAdmin = hasRole(RoleUtilisateur.PLATEFORME_ADMIN);
  const isParticulier = hasRole(RoleUtilisateur.PARTICULIER);

  // ---- Derived helpers -----------------------------------------------------

  /** Alias for estAuthentifie — matches the English naming convention used elsewhere. */
  const isAuthenticated = estAuthentifie;

  return {
    // State
    utilisateur,
    token,
    estAuthentifie,
    estEnChargement,
    erreur,

    // English aliases for convenience
    user: utilisateur,
    isAuthenticated,
    isLoading: estEnChargement,
    error: erreur,

    // Actions
    login,
    register,
    logout,
    clearError,

    // Role helpers
    hasRole,
    isSuperAdmin,
    isOrgAdmin,
    isParticulier,
  };
}

export default useAuth;
