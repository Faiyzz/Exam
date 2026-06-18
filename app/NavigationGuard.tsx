"use client";

import { useEffect } from "react";

export function NavigationGuard() {
  useEffect(() => {
    const handlePopState = () => {
      // Force push state again to block back navigation
      window.history.pushState(null, "", window.location.href);
    };

    // Push state initially to ensure we can trap the pop
    window.history.pushState(null, "", window.location.href);
    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  return null;
}
