import {
  mockCreators,
  mockLatestWorks,
  mockWorks,
  mockWorksSortedByScore,
  type Work,
} from "@/lib/mock";

export type { Work };

type RawWork = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  image_url: string | null;
  affiliate_url: string | null;
  price: number | null;
  score: number | string | null;
  published_at: string | null;
  created_at: string;
  is_indie: boolean | null;
  sample_url: string | null;
  creators: { name: string } | { name: string }[] | null;
  platforms:
    | { name: string; slug: string }
    | { name: string; slug: string }[]
    | null;
};

type RawRanking = {
  rank: number;
  score: number | string | null;
  works: RawWork | RawWork[] | null;
};

export type Creator = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
};

type Genre = {
  id: string;
  name: string;
  slug: string;
};

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export function hasPublicSupabase() {
  return Boolean(url && key);
}

function usingMock() {
  return !hasPublicSupabase();
}

async function supabaseFetch<T>(path: string, init?: RequestInit): Promise<T> {
  if (!url || !key) {
    throw new Error("Supabase public env is missing.");
  }

  const response = await fetch(`${url.replace(/\/$/, "")}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      Accept: "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Supabase request failed (${response.status}): ${body}`);
  }

  return response.json() as Promise<T>;
}

async function withFallback<T>(loader: () => Promise<T>, fallback: T): Promise<T> {
  if (usingMock()) return fallback;
  try {
    return await loader();
  } catch (error) {
    console.error("[supabase]", error);
    return fallback;
  }
}

function one<T>(value: T | T[] | null): T | null {
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function yen(price: number | null): string {
  if (price == null) return "価格は販売ページで確認";
  return `¥${price.toLocaleString("ja-JP")}`;
}

function platformLabel(platform: { name: string; slug: string } | null) {
  if (!platform) return "Unknown";
  if (platform.slug === "fc2-content-market") return "FC2";
  if (platform.slug === "pcolle") return "Pcolle";
  if (platform.slug === "myfans") return "MyFans";
  if (platform.slug === "fanza") return "FANZA";
  return platform.name;
}

function toWork(row: RawWork, overrideScore?: number | string | null): Work {
  const creator = one(row.creators)?.name ?? "Creator";
  const platform = one(row.platforms);
  const rawScore = overrideScore ?? row.score ?? 0;
  const score = typeof rawScore === "string" ? Number(rawScore) : rawScore;

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    creator,
    tag: row.published_at ? "新着" : row.is_indie ? "個人撮影" : "作品",
    score: Number.isFinite(score) ? Math.round(score) : 0,
    price: yen(row.price),
    note: row.description ?? "作品情報を準備中です。",
    affiliateUrl: row.affiliate_url,
    imageUrl: row.image_url,
    publishedAt: row.published_at,
    platform: platformLabel(platform),
    platformSlug: platform?.slug ?? "unknown",
    isIndie: Boolean(row.is_indie),
    sampleUrl: row.sample_url,
  };
}

const WORK_SELECT =
  "id,slug,title,description,image_url,affiliate_url,price,score,published_at,created_at,is_indie,sample_url,creators(name),platforms(name,slug)";

export async function getLatestWorks(limit = 12): Promise<Work[]> {
  return withFallback(async () => {
    const rows = await supabaseFetch<RawWork[]>(
      `works?select=${encodeURIComponent(WORK_SELECT)}&is_active=eq.true&order=published_at.desc.nullslast,created_at.desc&limit=${limit}`
    );
    return rows.map((row) => toWork(row));
  }, mockLatestWorks().slice(0, limit));
}

export async function getTopWorks(limit = 10): Promise<Work[]> {
  return withFallback(async () => {
    const today = new Date().toISOString().slice(0, 10);

    try {
      const rankings = await supabaseFetch<RawRanking[]>(
        `daily_rankings?select=${encodeURIComponent(
          `rank,score,works(${WORK_SELECT})`
        )}&ranking_date=eq.${today}&order=rank.asc&limit=${limit}`
      );

      const mapped = rankings
        .map((r) => {
          const work = one(r.works);
          return work ? toWork(work, r.score) : null;
        })
        .filter((w): w is Work => Boolean(w));

      if (mapped.length > 0) return mapped;
    } catch {
      // 日次ランキング未作成時は works.score 順へフォールバック
    }

    const rows = await supabaseFetch<RawWork[]>(
      `works?select=${encodeURIComponent(WORK_SELECT)}&is_active=eq.true&order=score.desc.nullslast,created_at.desc&limit=${limit}`
    );
    return rows.map((row) => toWork(row));
  }, mockWorksSortedByScore().slice(0, limit));
}

export async function getIndieTopWorks(limit = 12): Promise<Work[]> {
  return withFallback(async () => {
    const rows = await supabaseFetch<RawWork[]>(
      `works?select=${encodeURIComponent(WORK_SELECT)}&is_active=eq.true&is_indie=eq.true&order=score.desc.nullslast,published_at.desc.nullslast,created_at.desc&limit=${limit}`
    );
    return rows.map((row) => toWork(row));
  }, mockWorksSortedByScore().filter((work) => work.isIndie).slice(0, limit));
}

export async function getWorksByPeriod(days: number, limit = 60): Promise<Work[]> {
  return withFallback(async () => {
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

    const rows = await supabaseFetch<RawWork[]>(
      `works?select=${encodeURIComponent(WORK_SELECT)}&is_active=eq.true&published_at=gte.${encodeURIComponent(
        since
      )}&order=score.desc.nullslast,published_at.desc.nullslast&limit=${limit}`
    );

    return rows.map((row) => toWork(row));
  }, mockWorksSortedByScore()
    .filter((work) => {
      if (!work.publishedAt) return false;
      return Date.now() - new Date(work.publishedAt).getTime() <= days * 86400000;
    })
    .slice(0, limit));
}

export async function getWorksByMaxPrice(
  maxPrice: number,
  limit = 60
): Promise<Work[]> {
  return withFallback(async () => {
    const rows = await supabaseFetch<RawWork[]>(
      `works?select=${encodeURIComponent(WORK_SELECT)}&is_active=eq.true&price=not.is.null&price=lte.${maxPrice}&order=score.desc.nullslast,published_at.desc.nullslast&limit=${limit}`
    );

    return rows.map((row) => toWork(row));
  }, mockWorksSortedByScore()
    .filter((work) => {
      const n = Number(String(work.price).replace(/[^\d]/g, ""));
      return Number.isFinite(n) && n > 0 && n <= maxPrice;
    })
    .slice(0, limit));
}

export async function getSampleWorks(limit = 60): Promise<Work[]> {
  return withFallback(async () => {
    const rows = await supabaseFetch<RawWork[]>(
      `works?select=${encodeURIComponent(WORK_SELECT)}&is_active=eq.true&sample_url=not.is.null&order=score.desc.nullslast,published_at.desc.nullslast&limit=${limit}`
    );

    return rows.map((row) => toWork(row));
  }, mockWorksSortedByScore().filter((work) => Boolean(work.sampleUrl)).slice(0, limit));
}

export async function getWorkSlugs(
  limit = 5000
): Promise<{ slug: string; published_at: string | null; created_at: string }[]> {
  return withFallback(
    () =>
      supabaseFetch(
        `works?select=slug,published_at,created_at&is_active=eq.true&order=created_at.desc&limit=${limit}`
      ),
    mockWorks.map((work) => ({
      slug: work.slug,
      published_at: work.publishedAt,
      created_at: work.publishedAt ?? new Date().toISOString(),
    }))
  );
}

export async function getWorkBySlug(slug: string): Promise<Work | null> {
  return withFallback(async () => {
    const rows = await supabaseFetch<RawWork[]>(
      `works?select=${encodeURIComponent(WORK_SELECT)}&is_active=eq.true&slug=eq.${encodeURIComponent(
        slug
      )}&limit=1`
    );
    return rows[0] ? toWork(rows[0]) : null;
  }, mockWorks.find((work) => work.slug === slug) ?? null);
}

export async function getWorksByCreatorName(
  creatorName: string,
  limit = 24
): Promise<Work[]> {
  return withFallback(async () => {
    const creators = await supabaseFetch<{ id: string }[]>(
      `creators?select=id&name=eq.${encodeURIComponent(creatorName)}&limit=1`
    );
    const creatorId = creators[0]?.id;
    if (!creatorId) return [];

    const rows = await supabaseFetch<RawWork[]>(
      `works?select=${encodeURIComponent(WORK_SELECT)}&is_active=eq.true&creator_id=eq.${encodeURIComponent(
        creatorId
      )}&order=score.desc.nullslast,published_at.desc.nullslast&limit=${limit}`
    );
    return rows.map((row) => toWork(row));
  }, mockWorks.filter((work) => work.creator === creatorName).slice(0, limit));
}

export async function getCreators(): Promise<Creator[]> {
  return withFallback(
    () =>
      supabaseFetch<Creator[]>(
        "creators?select=id,name,slug,description&is_active=eq.true&order=name.asc"
      ),
    mockCreators
  );
}

export async function getCreatorBySlug(slug: string): Promise<Creator | null> {
  return withFallback(async () => {
    const rows = await supabaseFetch<Creator[]>(
      `creators?select=id,name,slug,description&is_active=eq.true&slug=eq.${encodeURIComponent(
        slug
      )}&limit=1`
    );
    return rows[0] ?? null;
  }, mockCreators.find((creator) => creator.slug === slug) ?? null);
}

export async function getGenres(): Promise<Genre[]> {
  return withFallback(
    () => supabaseFetch<Genre[]>("genres?select=id,name,slug&order=name.asc"),
    mockWorks.length
      ? [
          { id: "g1", name: "同人", slug: "doujin" },
          { id: "g2", name: "個人撮影", slug: "indie" },
        ]
      : []
  );
}
