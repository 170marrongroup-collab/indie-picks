"use client";

import { useEffect } from "react";

export function WorkViewTracker({ workId }: { workId: string }) {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const landing =
      window.sessionStorage.getItem("hit_landing") ||
      `${window.location.pathname}${window.location.search}`;
    const payload = JSON.stringify({
      workId,
      source: "view",
      utm_source: params.get("utm_source"),
      utm_medium: params.get("utm_medium"),
      utm_campaign: params.get("utm_campaign"),
      landing_path: landing,
    });

    fetch("/api/click", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  }, [workId]);

  return null;
}
