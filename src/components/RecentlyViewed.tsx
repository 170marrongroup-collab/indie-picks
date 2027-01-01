"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const KEY = "hit_recent";

type RecentItem = { slug: string; title: string };

export function RecordRecent({ slug, title }: { slug: string; title: string }) {
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      const parsed = raw ? (JSON.parse(raw) as RecentItem[]) : [];
      const next = [{ slug, title }, ...parsed.filter((item) => item.slug !== slug)].slice(0, 8);
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }, [slug, title]);
  return null;
}

export function RecentlyViewed() {
  const [items, setItems] = useState<RecentItem[]>([]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(KEY);
        const parsed = raw ? (JSON.parse(raw) as RecentItem[]) : [];
        setItems(Array.isArray(parsed) ? parsed.slice(0, 6) : []);
      } catch {
        setItems([]);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  if (!items.length) return null;

  return (
    <section className="discoveryShelf wrap">
      <div className="discoveryShelfHead">
        <div>
          <p className="kicker">RECENT</p>
          <h2>最近見た作品</h2>
        </div>
      </div>
      <div className="recentList">
        {items.map((item) => (
          <Link key={item.slug} href={`/work/${item.slug}`}>
            {item.title}
          </Link>
        ))}
      </div>
    </section>
  );
}
