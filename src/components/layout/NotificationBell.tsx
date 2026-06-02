"use client";

import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAppSelector } from "@/store";
import { useRouter } from "next/navigation";

/**
 * Notification bell icon with unread-count badge.
 * Wired directly to Redux alerts store for real-time updates.
 * Requirements: 2.2, 13.1
 */
export function NotificationBell() {
  const router = useRouter();
  const unreadCount = useAppSelector((state) => state.alerts.unreadCount);

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={
        unreadCount > 0
          ? `${unreadCount} notification${unreadCount > 1 ? "s" : ""} non lue${unreadCount > 1 ? "s" : ""}`
          : "Notifications"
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
