"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

/**
 * Apparition discrète au défilement. Utilisé avec parcimonie (titres de
 * section, blocs éditoriaux), jamais sur chaque carte.
 * Avec « réduire les animations », le contenu apparaît sans déplacement.
 */
export function Reveal({
  children,
  delay = 0,
  y = 24,
  className,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "section" | "li" | "header";
}) {
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Comp>
  );
}
