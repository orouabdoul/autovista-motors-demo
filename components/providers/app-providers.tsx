"use client";

import { MotionConfig } from "motion/react";
import { GarageProvider } from "@/components/providers/garage-provider";
import { ToastProvider } from "@/components/providers/toast-provider";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    // reducedMotion="user" : les animations de transformation sont coupées
    // si le système demande de réduire les animations.
    <MotionConfig reducedMotion="user" transition={{ ease: [0.22, 1, 0.36, 1] }}>
      <ToastProvider>
        <GarageProvider>{children}</GarageProvider>
      </ToastProvider>
    </MotionConfig>
  );
}
