"use client";

import { useEffect } from "react";

export function AttributionCapture() {
  useEffect(() => {
    if (!window.sessionStorage.getItem("hit_landing")) {
      window.sessionStorage.setItem(
        "hit_landing",
        `${window.location.pathname}${window.location.search}`
      );
    }
  }, []);

  return null;
}
