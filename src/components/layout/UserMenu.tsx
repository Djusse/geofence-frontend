"use client";

import { useRouter } from "next/navigation";
import { LogOut, Settings, User } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { useAppContent } from "@/hooks/useAppContent";
import { cn } from "@/lib/utils";

export function UserMenu() {
  const app = useAppContent();
  const { utilisateur, logout, isParticulier } = useAuth();
  const router = useRouter();

  if (!utilisateur) return null;

  const initials =
    `${utilisateur.prenom.charAt(0)}${utilisateur.nom.charAt(0)}`.toUpperCase();
  const fullName = `${utilisateur.prenom} ${utilisateur.nom}`;

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <div className="flex items-center gap-1">
      <LanguageSwitcher />
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              aria-label={app.chrome.userMenu}
              className="rounded-full"
            />
          }
        >
          <Avatar size="default">
            <AvatarFallback
              className={cn(isParticulier && "bg-[#f35704] text-white font-semibold")}
            >
              {initials}
            </AvatarFallback>
          </Avatar>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" side="bottom" sideOffset={8}>
          <DropdownMenuGroup>
            <DropdownMenuLabel className="flex flex-col gap-0.5 px-2 py-1.5">
              <span className="text-sm font-medium text-foreground">{fullName}</span>
              <span className="text-xs text-muted-foreground">{utilisateur.email}</span>
            </DropdownMenuLabel>
          </DropdownMenuGroup>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            className="cursor-pointer"
            onClick={() => router.push("/profil")}
          >
            <User className="mr-2 size-4" />
            {app.chrome.profile}
          </DropdownMenuItem>

          <DropdownMenuItem
            className="cursor-pointer"
            onClick={() => router.push("/parametres")}
          >
            <Settings className="mr-2 size-4" />
            {app.chrome.settings}
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            variant="destructive"
            className="cursor-pointer"
            onClick={handleLogout}
          >
            <LogOut className="mr-2 size-4" />
            {app.chrome.logout}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export default UserMenu;
