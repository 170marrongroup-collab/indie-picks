"use client";

import { useEffect, useState } from "react";

const KEY = "hit_favorites";

function readList() {
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function FavoriteButton({ slug }: { slug: string }) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSaved(readList().includes(slug));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [slug]);

  function toggle() {
    const current = readList();
    const next = current.includes(slug)
      ? current.filter((item) => item !== slug)
      : [slug, ...current].slice(0, 40);
    window.localStorage.setItem(KEY, JSON.stringify(next));
    setSaved(next.includes(slug));
  }

  return (
    <button type="button" className="secondary" onClick={toggle}>
      {saved ? "保存済み" : "あとで見る"}
    </button>
  );
}
