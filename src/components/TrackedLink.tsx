"use client";

import type { MouseEvent, ReactNode } from "react";

type Props = {
  workId?: string;
  creatorId?: string;
  source: "detail" | "affiliate";
  href: string;
  className?: string;
  external?: boolean;
  children: ReactNode;
};

function attribution() {
  if (typeof window === "undefined") {
    return {};
  }
  const params = new URLSearchParams(window.location.search);
  const landing =
    window.sessionStorage.getItem("hit_landing") ||
    `${window.location.pathname}${window.location.search}`;
  return {
    utm_source: params.get("utm_source"),
    utm_medium: params.get("utm_medium"),
    utm_campaign: params.get("utm_campaign"),
    landing_path: landing,
  };
}

export function TrackedLink({
  workId,
  creatorId,
  source,
  href,
  className,
  external = false,
  children,
}: Props) {
  function handleClick(_event: MouseEvent<HTMLAnchorElement>) {
    try {
      const payload = JSON.stringify({
        workId,
        creatorId,
        source,
        ...attribution(),
      });

      if (navigator.sendBeacon) {
        const blob = new Blob([payload], { type: "application/json" });
        navigator.sendBeacon("/api/click", blob);
      } else {
        fetch("/api/click", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      }
    } catch {
      // クリック記録失敗でも遷移は止めない
    }
  }

  return (
    <a
      href={href}
      className={className}
      onClick={handleClick}
      target={external ? "_blank" : undefined}
      rel={external ? "sponsored nofollow noopener noreferrer" : undefined}
    >
      {children}
    </a>
  );
}
