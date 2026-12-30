import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import apiClient from "@/lib/api-client";
import type { Utilisateur } from "@/types/auth";

/** Photo de profil, ou les initiales s'il n'y en a pas. */
export function UserAvatar({ utilisateur, className, classeInitiales, size }: {
  utilisateur: Utilisateur | null;
  className?: string;
  classeInitiales?: string;
  size?: "default" | "sm" | "lg";
}) {
  const initiales = `${utilisateur?.prenom[0] ?? ""}${utilisateur?.nom[0] ?? ""}`.toUpperCase() || "?";
  return (
    <Avatar size={size} className={className}>
      {utilisateur?.photoUrl && (
        <AvatarImage src={new URL(utilisateur.photoUrl, apiClient.defaults.baseURL).href} alt="" />
      )}
      <AvatarFallback className={classeInitiales}>{initiales}</AvatarFallback>
    </Avatar>
  );
}
