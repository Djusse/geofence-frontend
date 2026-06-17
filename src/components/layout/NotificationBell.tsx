"use client";

import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAppSelector } from "@/store";
import { useRouter } from "next/navigation";
import { useAppContent } from "@/hooks/useAppContent";

export function NotificationBell() {
  const app = useAppContent();
  const router = useRouter();
  const unreadCount = useAppSelector((state) => state.alerts.unreadCount);

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={
        unreadCount > 0
          ? app.chrome.notifications(unreadCount)
          : app.chrome.notificationsEmpty
      }
      className="relative"
      onClick={() => router.push("/alerts")}
    >
      <Bell className="size-5" />
      {unreadCount > 0 && (
        <Badge
          variant="destructive"
          className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold"
        >
          {unreadCount > 99 ? "99+" : unreadCount}
        </Badge>
      )}
    </Button>
  );
}

export default NotificationBell;
