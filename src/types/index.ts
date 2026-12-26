/**
 * Central re-export for all Yowfencer Frontend type definitions.
 *
 * Import from this file to access any type in the application:
 *   import type { Utilisateur, RoleUtilisateur } from "@/types";
 */

// Authentication & authorization
export type {
  PreferencesUtilisateur,
  Utilisateur,
  EtatAuthentification,
  IdentifiantsConnexion,
  ReponseAuthentification,
  RequeteChangementMotDePasse,
  RequeteChangementEmail,
  RequeteInscriptionParticulier,
  RequeteInscriptionPlateforme,
  EntreeHistoriqueConnexion,
} from "./auth";
export { RoleUtilisateur } from "./auth";

// Monitored objects, parameters, devices, plateformes
export type {
  SeuilSimple,
  SeuilDynamique,
  PlageHoraireAvecSeuil,
  RegleTendance,
  RegleAlerteNumerique,
  ConfigurationChaine,
  ParametreNumerique,
  ParametreGeospatialComplet,
  ParametreChaine,
  Parametre,
  Appareil,
  StatutConnexionAppareil,
  ObjetSurveille,
  Plateforme,
  ConfigurationWebhook,
  DefinitionTypeParametre,
  ModeleObjet,
} from "./objects";
export {
  TypeParametre,
  StatutObjet,
  StatutAppareil,
  TypeRegleAlerte,
  DeviceKind,
} from "./objects";

// Device manager (profiles, pairing, sensors)
export type {
  DevicePairingMethod,
  DeviceProfile,
  DeviceSensorDefinition,
} from "./devices";

// Measurements & real-time
export type {
  ValeurMesure,
  Mesure,
  MiseAJourTempsReel,
  ReponsePollling,
  ParamRequeteMesures,
  ConfigurationPriorite,
  ConfigurationPolling,
  ParamsPolling,
  StatutPolling,
  ErreurPolling,
} from "./measurements";
export { type StatutMesure, type TypeMiseAJour, type SourceMiseAJour, type IntervalleAgregation } from "./measurements";

// Alerts
export type {
  DonneesAlerteSeuil,
  DonneesAlerteZone,
  DonneesAlerteValeur,
  DonneesAlerteAppareil,
  DonneesAlerteTrajet,
  DonneesAlerte,
  Alerte,
  RegleAlerte,
  FiltresAlertes,
  LivraisonWebhook,
} from "./alerts";
export { SeveriteAlerte, TypeAlerte, StatutLivraisonWebhook } from "./alerts";

// Geospatial (PostGIS-compatible)
export type {
  PositionGeoJSON,
  PointGeoJSON,
  PolygoneGeoJSON,
  LigneGeoJSON,
  ZoneCercle,
  ZonePolygone,
  PointPassage,
  TrajetPredefini,
  MesureGeospatiale,
  RegleZone,
  ParametreGeospatial,
  ZoneCercleAvecRegles,
  ZonePolygoneAvecRegles,
  TrajetPredefiniAvecRegles,
  EstimationETA,
} from "./geospatial";
export { TypeRegleZone, ActionRegleZone } from "./geospatial";

// Subscriptions
export type {
  LimitesAbonnement,
  UtilisationAbonnement,
  PlanAbonnement,
  Abonnement,
  EntreeHistoriqueAbonnement,
  RequeteChangementPlan,
} from "./subscriptions";
export { StatutAbonnement, PeriodeFacturation, TypePlan, DeviseAbonnement } from "./subscriptions";

// Export & reports
export type {
  ResultatExport,
  LigneExportMesure,
  OptionsExport,
  PorteeRapport,
  StatistiquesResumeRapport,
  SerieRapport,
  RequeteRapport,
  RapportGenere,
  FrequenceRapport,
  RapportPlanifie,
  RequeteCreerRapportPlanifie,
} from "./reports";

// Plateforme admin & SuperAdmin (LivraisonWebhook admin : import depuis ./admin)
export type {
  CleApiPlateforme,
  ConfigurationWebhookEtendue,
  StatistiquesOrganisation,
  StatistiquesGlobales,
  ComptePlateforme,
  CompteParticulier,
  AlerteSysteme,
  RequeteSuspensionCompte,
} from "./admin";

// API utilities
export type {
  ParamsPagination,
  ReponsePaginee,
  PlageDate,
  ErreurApi,
  ErreurConviviale,
  ReponseApi,
  OptionsRequete,
  RequeteExport,
  Notification,
  EtatModal,
} from "./api";
export { type FormatExport, type TypeNotification } from "./api";
