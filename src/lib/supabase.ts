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
  sample_embed_url?: string | null;
  duration_minutes?: number | null;
  floor_slug?: string | null;
  rating?: number | string | null;
  list_price?: number | null;
  sale_ends_at?: string | null;
  review_comment?: string | null;
  updated_at?: string | null;
  price_fetched_at?: string | null;
  review_count?: number | null;
  campaign_title?: string | null;
  sale_starts_at?: string | null;
  previous_price?: number | null;
  lowest_price?: number | null;
  price_dropped_at?: string | null;
  discount_percent?: number | null;
  source_rank?: number | null;
  source_rank_type?: string | null;
  creators: { name: string; slug?: string } | { name: string; slug?: string }[] | null;
  platforms:
    | { name: string; slug: string }
    | { name: string; slug: string }[]
    | null;
  work_genres?:
    | { genres: { name: string; slug: string } | { name: string; slug: string }[] | null }[]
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
  affiliateUrl?: string | null;
  imageUrl?: string | null;
  imagePermission?: boolean;
  platformSlug?: string | null;
  isFeatured?: boolean;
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
    next: { revalidate: 300 },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Supabase request failed (${response.status}): ${body}`);
  }

  return response.json() as Promise<T>;
}

function allowMock() {
  return usingMock() && process.env.NODE_ENV !== "production";
}

async function withFallback<T>(loader: () => Promise<T>, fallback: T): Promise<T> {
  const empty = (Array.isArray(fallback) ? [] : null) as T;
  if (allowMock()) return fallback;
  if (usingMock()) return empty;
  try {
    return await loader();
  } catch (error) {
    console.error("[supabase]", error);
    return empty;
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
  const creatorRow = one(row.creators);
  const creator = creatorRow?.name ?? "Creator";
  const platform = one(row.platforms);
  const rawScore = overrideScore ?? row.score ?? 0;
  const score = typeof rawScore === "string" ? Number(rawScore) : rawScore;
  const ratingRaw = row.rating;
  const rating = typeof ratingRaw === "string" ? Number(ratingRaw) : ratingRaw ?? null;
  const genres = (row.work_genres ?? [])
    .map((link) => one(link.genres))
    .filter((genre): genre is { name: string; slug: string } => Boolean(genre?.slug));

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    creator,
    tag: row.published_at ? "新着" : row.is_indie ? "個人撮影" : "作品",
    score: Number.isFinite(score) ? Math.round(score) : 0,
    price: yen(row.price),
    note: row.description && row.description !== "作品情報を準備中です。"
      ? row.description
      : "",
    affiliateUrl: row.affiliate_url,
    imageUrl: row.image_url,
    publishedAt: row.published_at,
    platform: platformLabel(platform),
    platformSlug: platform?.slug ?? "unknown",
    isIndie: Boolean(row.is_indie),
    sampleUrl: row.sample_embed_url || row.sample_url,
    durationMinutes: row.duration_minutes ?? null,
    floorSlug: row.floor_slug ?? null,
    rating: Number.isFinite(rating) ? Number(rating) : null,
    listPrice: row.list_price ?? null,
    saleEndsAt: row.sale_ends_at ?? null,
    reviewComment: row.review_comment ?? null,
    priceYen: row.price,
    creatorSlug: creatorRow?.slug ?? null,
    genres,
    updatedAt: row.updated_at ?? null,
    priceFetchedAt: row.price_fetched_at ?? null,
    reviewCount: row.review_count ?? null,
    campaignTitle: row.campaign_title ?? null,
    saleStartsAt: row.sale_starts_at ?? null,
    previousPrice: row.previous_price ?? null,
    lowestPrice: row.lowest_price ?? null,
    priceDroppedAt: row.price_dropped_at ?? null,
    discountPercent: row.discount_percent ?? null,
    sourceRank: row.source_rank ?? null,
    sourceRankType: row.source_rank_type ?? null,
  };
}

const WORK_SELECT =
  "id,slug,title,description,image_url,affiliate_url,price,score,published_at,created_at,updated_at,is_indie,sample_url,sample_embed_url,duration_minutes,floor_slug,rating,list_price,sale_ends_at,review_comment,price_fetched_at,review_count,campaign_title,sale_starts_at,previous_price,lowest_price,price_dropped_at,discount_percent,source_rank,source_rank_type,creators(name,slug),platforms(name,slug),work_genres(genres(name,slug))";

const WORK_SELECT_LEGACY =
  "id,slug,title,description,image_url,affiliate_url,price,score,published_at,created_at,is_indie,sample_url,creators(name),platforms(name,slug)";

async function fetchWorks(query: string): Promise<RawWork[]> {
  try {
    return await supabaseFetch<RawWork[]>(
      query.replace("__SELECT__", encodeURIComponent(WORK_SELECT))
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (!/sample_embed_url|duration_minutes|floor_slug|rating|list_price|sale_ends_at|review_comment|price_fetched_at|review_count|campaign_title|sale_starts_at|previous_price|lowest_price|price_dropped_at|discount_percent|source_rank|work_genres/.test(message)) throw error;
    return supabaseFetch<RawWork[]>(
      query.replace("__SELECT__", encodeURIComponent(WORK_SELECT_LEGACY))
    );
  }
}

export async function getLatestWorks(limit = 12): Promise<Work[]> {
  return withFallback(async () => {
    const rows = await fetchWorks(
      `works?select=__SELECT__&is_active=eq.true&order=published_at.desc.nullslast,created_at.desc&limit=${limit}`
    );
    return rows.map((row) => toWork(row));
  }, mockLatestWorks().slice(0, limit));
}

export async function getTopWorks(limit = 10): Promise<Work[]> {
  return withFallback(async () => {
    const today = new Date().toISOString().slice(0, 10);

    try {
      let rankings: RawRanking[] = [];
      try {
        rankings = await supabaseFetch<RawRanking[]>(
          `daily_rankings?select=${encodeURIComponent(
            `rank,score,works(${WORK_SELECT})`
          )}&ranking_date=eq.${today}&order=rank.asc&limit=${limit}`
        );
      } catch {
        rankings = await supabaseFetch<RawRanking[]>(
          `daily_rankings?select=${encodeURIComponent(
            `rank,score,works(${WORK_SELECT_LEGACY})`
          )}&ranking_date=eq.${today}&order=rank.asc&limit=${limit}`
        );
      }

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

    const rows = await fetchWorks(
      `works?select=__SELECT__&is_active=eq.true&order=score.desc.nullslast,created_at.desc&limit=${limit}`
    );
    return rows.map((row) => toWork(row));
  }, mockWorksSortedByScore().slice(0, limit));
}

export async function getIndieTopWorks(limit = 12): Promise<Work[]> {
  return withFallback(async () => {
    const rows = await fetchWorks(
      `works?select=__SELECT__&is_active=eq.true&is_indie=eq.true&order=score.desc.nullslast,published_at.desc.nullslast,created_at.desc&limit=${limit}`
    );
    return rows.map((row) => toWork(row));
  }, mockWorksSortedByScore().filter((work) => work.isIndie).slice(0, limit));
}

export async function getWorksByPeriod(days: number, limit = 60): Promise<Work[]> {
  return withFallback(async () => {
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

    const rows = await fetchWorks(
      `works?select=__SELECT__&is_active=eq.true&published_at=gte.${encodeURIComponent(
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
    const rows = await fetchWorks(
      `works?select=__SELECT__&is_active=eq.true&price=not.is.null&price=lte.${maxPrice}&order=score.desc.nullslast,published_at.desc.nullslast&limit=${limit}`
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
    const rows = await fetchWorks(
      `works?select=__SELECT__&is_active=eq.true&sample_url=not.is.null&order=score.desc.nullslast,published_at.desc.nullslast&limit=${limit}`
    );

    return rows.map((row) => toWork(row));
  }, mockWorksSortedByScore().filter((work) => Boolean(work.sampleUrl)).slice(0, limit));
}

export async function getWorkSlugs(
  limit = 20000
): Promise<{ slug: string; published_at: string | null; created_at: string; updated_at?: string | null }[]> {
  return withFallback(
    async () => {
      try {
        return await supabaseFetch(
          `works?select=slug,published_at,created_at,updated_at&is_active=eq.true&order=created_at.desc&limit=${limit}`
        );
      } catch {
        return supabaseFetch(
          `works?select=slug,published_at,created_at&is_active=eq.true&order=created_at.desc&limit=${limit}`
        );
      }
    },
    mockWorks.map((work) => ({
      slug: work.slug,
      published_at: work.publishedAt,
      created_at: work.publishedAt ?? new Date().toISOString(),
      updated_at: work.updatedAt ?? work.publishedAt,
    }))
  );
}

export async function getWorkBySlug(slug: string): Promise<Work | null> {
  return withFallback(async () => {
    const rows = await fetchWorks(
      `works?select=__SELECT__&is_active=eq.true&slug=eq.${encodeURIComponent(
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

    const rows = await fetchWorks(
      `works?select=__SELECT__&is_active=eq.true&creator_id=eq.${encodeURIComponent(
        creatorId
      )}&order=score.desc.nullslast,published_at.desc.nullslast&limit=${limit}`
    );
    return rows.map((row) => toWork(row));
  }, mockWorks.filter((work) => work.creator === creatorName).slice(0, limit));
}

type RawCreator = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  affiliate_url?: string | null;
  image_url?: string | null;
  image_permission?: boolean | null;
  platform_slug?: string | null;
  is_featured?: boolean | null;
};

function toCreator(row: RawCreator): Creator {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    affiliateUrl: row.affiliate_url ?? null,
    imageUrl: row.image_permission ? row.image_url ?? null : null,
    imagePermission: Boolean(row.image_permission),
    platformSlug: row.platform_slug ?? null,
    isFeatured: Boolean(row.is_featured),
  };
}

async function fetchCreators(query: string): Promise<Creator[]> {
  try {
    const rows = await supabaseFetch<RawCreator[]>(
      query.replace(
        "__SELECT__",
        "id,name,slug,description,affiliate_url,image_url,image_permission,platform_slug,is_featured"
      )
    );
    return rows.map(toCreator);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (!/affiliate_url|image_url|image_permission|platform_slug|is_featured/.test(message)) {
      throw error;
    }
    const rows = await supabaseFetch<RawCreator[]>(
      query.replace("__SELECT__", "id,name,slug,description")
    );
    return rows.map(toCreator);
  }
}

export async function getCreators(): Promise<Creator[]> {
  return withFallback(
    () =>
      fetchCreators(
        "creators?select=__SELECT__&is_active=eq.true&order=name.asc"
      ),
    mockCreators
  );
}

export async function getCreatorBySlug(slug: string): Promise<Creator | null> {
  return withFallback(async () => {
    const rows = await fetchCreators(
      `creators?select=__SELECT__&is_active=eq.true&slug=eq.${encodeURIComponent(
        slug
      )}&limit=1`
    );
    return rows[0] ?? null;
  }, mockCreators.find((creator) => creator.slug === slug) ?? null);
}

export async function getMyFansCreators(limit = 12): Promise<Creator[]> {
  const creators = await getCreators();
  return creators
    .filter((creator) => creator.platformSlug === "myfans" || creator.isFeatured)
    .slice(0, limit);
}

export async function getCatalogWorks(options: {
  q?: string;
  platform?: string;
  maxPrice?: number;
  sampleOnly?: boolean;
  sort?: "score" | "new" | "price";
  offset?: number;
  limit?: number;
}): Promise<Work[]> {
  const limit = options.limit ?? 24;
  const offset = options.offset ?? 0;
  const mockFiltered = () => {
    let works = options.sort === "new" ? mockLatestWorks() : mockWorksSortedByScore();
    if (options.q) {
      const needle = options.q.toLowerCase();
      works = works.filter(
        (work) =>
          work.title.toLowerCase().includes(needle) ||
          work.creator.toLowerCase().includes(needle)
      );
    }
    if (options.platform) {
      works = works.filter((work) => work.platformSlug === options.platform);
    }
    if (options.maxPrice) {
      works = works.filter((work) => (work.priceYen ?? 0) > 0 && (work.priceYen ?? 0) <= options.maxPrice!);
    }
    if (options.sampleOnly) works = works.filter((work) => Boolean(work.sampleUrl));
    if (options.sort === "price") {
      works = [...works].sort((a, b) => (a.priceYen ?? 999999) - (b.priceYen ?? 999999));
    }
    return works.slice(offset, offset + limit);
  };

  return withFallback(async () => {
    const filters = ["is_active=eq.true"];
    if (options.maxPrice) filters.push(`price=lte.${options.maxPrice}`);
    if (options.sampleOnly) filters.push("sample_url=not.is.null");
    if (options.platform) {
      const platforms = await supabaseFetch<{ id: string }[]>(
        `platforms?select=id&slug=eq.${encodeURIComponent(options.platform)}&limit=1`
      );
      if (!platforms[0]?.id) return [];
      filters.push(`platform_id=eq.${platforms[0].id}`);
    }
    if (options.q) {
      const q = encodeURIComponent(`*${options.q}*`);
      const creators = await supabaseFetch<{ id: string }[]>(
        `creators?select=id&name=ilike.${q}&limit=40`
      );
      const creatorIds = creators.map((row) => row.id);
      if (creatorIds.length) {
        filters.push(`or=(title.ilike.${q},creator_id.in.(${creatorIds.join(",")}))`);
      } else {
        filters.push(`title.ilike.${q}`);
      }
    }
    const order =
      options.sort === "new"
        ? "published_at.desc.nullslast,created_at.desc"
        : options.sort === "price"
          ? "price.asc.nullslast"
          : "score.desc.nullslast,created_at.desc";
    const rows = await fetchWorks(
      `works?select=__SELECT__&${filters.join("&")}&order=${order}&offset=${offset}&limit=${limit}`
    );
    return rows.map((row) => toWork(row));
  }, mockFiltered());
}

export async function getSaleWorks(options: {
  mode?: "sale" | "today" | "ending";
  sort?: "discount" | "ending" | "popular";
  offset?: number;
  limit?: number;
}): Promise<Work[]> {
  const limit = options.limit ?? 24;
  const offset = options.offset ?? 0;
  const mode = options.mode ?? "sale";
  const sort = options.sort ?? (mode === "ending" ? "ending" : "discount");

  const mockSale = () => {
    const now = Date.now();
    let works = mockWorks.filter((work) => {
      const discount = work.discountPercent ?? 0;
      if (mode === "today") return Boolean(work.priceDroppedAt);
      if (mode === "ending") {
        if (!work.saleEndsAt) return false;
        const end = new Date(work.saleEndsAt).getTime();
        return end > now && end - now <= 3 * 86400000;
      }
      return discount > 0 || Boolean(work.campaignTitle);
    });
    works = [...works].sort((a, b) => {
      if (sort === "ending") {
        return new Date(a.saleEndsAt ?? 0).getTime() - new Date(b.saleEndsAt ?? 0).getTime();
      }
      if (sort === "popular") return b.score - a.score;
      return (b.discountPercent ?? 0) - (a.discountPercent ?? 0);
    });
    return works.slice(offset, offset + limit);
  };

  return withFallback(async () => {
    const filters = ["is_active=eq.true"];
    const now = new Date().toISOString();
    if (mode === "today") {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      filters.push(`price_dropped_at=gte.${encodeURIComponent(start.toISOString())}`);
    } else if (mode === "ending") {
      const until = new Date(Date.now() + 3 * 86400000).toISOString();
      filters.push(`sale_ends_at=gte.${encodeURIComponent(now)}`);
      filters.push(`sale_ends_at=lte.${encodeURIComponent(until)}`);
    } else {
      filters.push("discount_percent=gt.0");
    }
    const order =
      sort === "ending"
        ? "sale_ends_at.asc.nullslast"
        : sort === "popular"
          ? "score.desc.nullslast"
          : "discount_percent.desc.nullslast,score.desc.nullslast";
    try {
      const rows = await fetchWorks(
        `works?select=__SELECT__&${filters.join("&")}&order=${order}&offset=${offset}&limit=${limit}`
      );
      return rows.map((row) => toWork(row));
    } catch {
      const rows = await fetchWorks(
        `works?select=__SELECT__&is_active=eq.true&list_price=not.is.null&order=score.desc.nullslast&offset=${offset}&limit=${limit}`
      );
      return rows
        .map((row) => toWork(row))
        .filter((work) => (work.listPrice ?? 0) > (work.priceYen ?? 0));
    }
  }, mockSale());
}

export async function getWorksByCreatorId(creatorId: string, limit = 24): Promise<Work[]> {
  return withFallback(async () => {
    const direct = await fetchWorks(
      `works?select=__SELECT__&is_active=eq.true&creator_id=eq.${encodeURIComponent(
        creatorId
      )}&order=score.desc.nullslast,published_at.desc.nullslast&limit=${limit}`
    );
    let extraIds: string[] = [];
    try {
      const links = await supabaseFetch<{ work_id: string }[]>(
        `work_creators?select=work_id&creator_id=eq.${encodeURIComponent(creatorId)}&limit=${limit}`
      );
      extraIds = links.map((row) => row.work_id);
    } catch {
      extraIds = [];
    }
    const extra = extraIds.length
      ? await fetchWorks(
          `works?select=__SELECT__&is_active=eq.true&id=in.(${extraIds.join(",")})&limit=${limit}`
        )
      : [];
    const merged = new Map<string, Work>();
    for (const row of [...direct, ...extra]) merged.set(row.id, toWork(row));
    return [...merged.values()].slice(0, limit);
  }, []);
}

export async function getRelatedWorks(work: Work, limit = 6): Promise<Work[]> {
  const latest = await getTopWorks(24);
  return latest.filter((item) => item.id !== work.id).slice(0, limit);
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
