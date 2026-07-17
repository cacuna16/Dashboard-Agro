"use client";

import type { ReactNode } from "react";
import { ThemeProvider } from "@/lib/hooks/use-theme";
import { DashboardProvider } from "@/lib/state/dashboard-context";
import { UiProvider } from "@/lib/state/ui-context";

/** Composes all client-side providers in one place. */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <DashboardProvider>
        <UiProvider>{children}</UiProvider>
      </DashboardProvider>
    </ThemeProvider>
  );
}
