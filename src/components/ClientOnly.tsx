"use client";

import { useEffect, useState, ReactNode } from "react";

export function ClientOnly({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <>{/* Render nothing on server to avoid hydration mismatch */}</>;
  }

  return <>{children}</>;
}