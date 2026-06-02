"use client";

import { Sidebar } from "./Sidebar";
import { Header } from "./Header";

interface AppLayoutProps {
  children: React.ReactNode;
}

/**
 * Main application layout combining Sidebar + Header + content area.
 * Requirements: 2.1, 2.2, 2.3, 13.1, 13.3
 */
export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar */}
      <Sidebar />

      {/* Main area — offset by sidebar width on desktop */}
      <div className="flex flex-col lg:pl-64">
        {/* Header */}
        <Header />

        {/* Page content */}
        <main className="flex-1 p-3 sm:p-4 lg:p-6 pb-safe" id="main-content">
          {children}
        </main>
      </div>
    </div>
  );
}

export default AppLayout;
