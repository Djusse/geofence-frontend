/**
 * Next.js Proxy (formerly Middleware) — Route protection and role-based access control.
 *
 * NOTE: In Next.js 16+, `middleware.ts` is deprecated and renamed to `proxy.ts`.
 * The exported function must be named `proxy` (not `middleware`).
 *
 * Token is read from the `geofence_token` cookie (localStorage is not accessible here).
 * The login flow must set this cookie in addition to localStorage.
 *
 * Route classification:
 *  - Public routes: accessible without authentication
 *  - Protected routes: require any authenticated user
 *  - Org-admin routes: require PLATEFORME_ADMIN or SUPERADMIN
 *  - Superadmin routes: require SUPERADMIN only
 *
 * Requirements: 1.3, 1.4, 1.5, 18.1
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// ---------------------------------------------------------------------------
// Route definitions
// ---------------------------------------------------------------------------

/** Routes accessible without authentication. */
const PUBLIC_ROUTES = [
  "/",
  "/login",
  "/register",
  "/reset-password",
  "/verify-email",
  "/tarifs",
  "/fonctionnalites",
  "/documentation-api",
  "/cgu",
  "/confidentialite",
  // Legacy aliases
  "/pricing",
  "/features",
  "/docs",
];

/** Route prefixes accessible to any authenticated user. */
const PROTECTED_PREFIXES = [
  "/dashboard",
  "/objects",
  "/objets",
  "/alerts",
  "/alertes",
  "/abonnement",
  "/profil",
  "/rapports",
];

/** Route prefixes accessible to PLATEFORME_ADMIN and SUPERADMIN. */
const ORG_ADMIN_PREFIXES = [
  "/templates",
  "/cles-api",
  "/webhook",
  "/statistiques",
];

/** Route prefixes accessible to SUPERADMIN only. */
const SUPERADMIN_PREFIXES = [
  "/plateformes",
  "/particuliers",
  "/capteurs",
  "/abonnements",
  "/chiffre-affaires",
  "/parametres",
];

// ---------------------------------------------------------------------------
// Role constants (mirrors RoleUtilisateur enum — cannot import TS enums here)
// ---------------------------------------------------------------------------

const ROLE_SUPERADMIN = "SUPERADMIN";
const ROLE_ORG_ADMIN = "PLATEFORME_ADMIN";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(route + "/"),
  );
}

function matchesPrefixes(pathname: string, prefixes: string[]): boolean {
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(prefix + "/"),
  );
}

/**
 * Decode the role claim from a JWT without verifying the signature.
 * Signature verification happens on the API server; here we only need
 * the role for routing decisions (the API will reject invalid tokens).
 */
function getRoleFromToken(token: string): string | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    // Base64url → Base64 → JSON
    const payload = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const decoded = JSON.parse(atob(payload));
    return typeof decoded.role === "string" ? decoded.role : null;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Proxy function
// ---------------------------------------------------------------------------

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Always allow Next.js internals and static assets
  if (
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/api/") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // Ancien lien magique du superAdmin : il se connecte désormais comme tout le monde
  if (pathname === "/admin-access") {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Public routes — no auth required
  if (isPublicRoute(pathname)) {
    return NextResponse.next();
  }

  // Read the JWT from the cookie
  const token = request.cookies.get("geofence_token")?.value ?? null;

  // Not authenticated → redirect to login
  if (!token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const role = getRoleFromToken(token);

  // Could not decode role (malformed token) → redirect to login
  if (!role) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  // Superadmin-only routes
  if (matchesPrefixes(pathname, SUPERADMIN_PREFIXES)) {
    if (role !== ROLE_SUPERADMIN) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  }

  // Org-admin routes (PLATEFORME_ADMIN or SUPERADMIN)
  if (matchesPrefixes(pathname, ORG_ADMIN_PREFIXES)) {
    if (role !== ROLE_ORG_ADMIN && role !== ROLE_SUPERADMIN) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  }

  // General protected routes — any authenticated user
  if (matchesPrefixes(pathname, PROTECTED_PREFIXES)) {
    return NextResponse.next();
  }

  // Unknown route — let Next.js handle it (404, etc.)
  return NextResponse.next();
}

// ---------------------------------------------------------------------------
// Matcher — run proxy on all routes except Next.js internals
// ---------------------------------------------------------------------------

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
