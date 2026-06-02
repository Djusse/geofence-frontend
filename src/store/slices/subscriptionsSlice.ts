/**
 * Redux slice for subscription state.
 * Requirements: 8.1, 8.2, 8.6, 8.8
 */

import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import subscriptionsService, {
  ABONNEMENT_MOCK,
  HISTORIQUE_MOCK,
  PLANS_MOCK,
} from "@/lib/subscriptions-service";
import type {
  Abonnement,
  PlanAbonnement,
  EntreeHistoriqueAbonnement,
} from "@/types/subscriptions";

interface SubscriptionsState {
  abonnement: Abonnement | null;
  plans: PlanAbonnement[];
  historique: EntreeHistoriqueAbonnement[];
  isLoading: boolean;
  error: string | null;
}

const initialState: SubscriptionsState = {
  abonnement: ABONNEMENT_MOCK,
  plans: PLANS_MOCK,
  historique: HISTORIQUE_MOCK,
  isLoading: false,
  error: null,
};

export const fetchAbonnement = createAsyncThunk(
  "subscriptions/fetchAbonnement",
  async () => subscriptionsService.obtenirAbonnement()
);

export const fetchPlans = createAsyncThunk(
  "subscriptions/fetchPlans",
  async () => subscriptionsService.listerPlans()
);

export const fetchHistorique = createAsyncThunk(
  "subscriptions/fetchHistorique",
  async () => subscriptionsService.obtenirHistorique()
);

export const changerPlan = createAsyncThunk(
  "subscriptions/changerPlan",
  async (nouveauPlanId: string) =>
    subscriptionsService.changerPlan({
      nouveauPlanId,
      effectifFinPeriode: false,
    })
);

const subscriptionsSlice = createSlice({
  name: "subscriptions",
  initialState,
  reducers: {
    setAbonnement(state, action: PayloadAction<Abonnement>) {
      state.abonnement = action.payload;
    },
    clearSubscriptionError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAbonnement.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAbonnement.fulfilled, (state, action) => {
        state.isLoading = false;
        state.abonnement = action.payload;
      })
      .addCase(fetchAbonnement.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? "Erreur de chargement";
      })
      .addCase(fetchPlans.fulfilled, (state, action) => {
        state.plans = action.payload;
      })
      .addCase(fetchHistorique.fulfilled, (state, action) => {
        state.historique = action.payload;
      })
      .addCase(changerPlan.fulfilled, (state, action) => {
        state.abonnement = action.payload;
      });
  },
});

export const { setAbonnement, clearSubscriptionError } =
  subscriptionsSlice.actions;
export default subscriptionsSlice.reducer;
