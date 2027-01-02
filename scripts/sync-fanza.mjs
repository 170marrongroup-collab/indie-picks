#!/usr/bin/env node
/**
 * FANZA doujin sync via DMM Affiliate API v3 ItemList.
 * Upserts works/creators/genres into Supabase and rebuilds daily rankings.
 *
 * Required env:
 *   DMM_API_ID, DMM_AFFILIATE_ID,
 *   NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY
 */

const API_ENDPOINT = "https://api.dmm.com/affiliate/v3/ItemList";

function env(name) {
  const value = process.env[name];
  return typeof value === "string" ? value.trim() : "";
}

function missingEnv() {
  return [
    "DMM_API_ID",
    "DMM_AFFILIATE_ID",
    "NEXT_PUBLIC_SUPABASE_URL",
    "SUPABASE_SECRET_KEY",
  ].filter((name) => !env(name));
}

function fail(message, code = 1) {
  console.error(`[fanza-sync] ${message}`);
  process.exit(code);
}

function clampInt(value, fallback, min, max) {
  const n = Number.parseInt(String(value ?? ""), 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function slugify(value, fallback) {
  const ascii = String(value ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
  return ascii || fallback;
}

function hashSlug(prefix, value) {
  const input = String(value ?? "");
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `${prefix}-${(hash >>> 0).toString(16)}`;
}

function parsePrice(raw) {
  if (raw == null) return null;
  const digits = String(raw).replace(/[^\d]/g, "");
  if (!digits) return null;
  const n = Number.parseInt(digits, 10);
  return Number.isFinite(n) ? n : null;
}

function firstInfo(list) {
  if (!Array.isArray(list) || list.length === 0) return null;
  return list[0] ?? null;
}

function imageOf(item) {
  return (
    item?.imageURL?.large ||
    item?.imageURL?.list ||
    item?.imageURL?.small ||
    null
  );
}

function sampleOf(item) {
  const movie = item?.sampleMovieURL;
  if (!movie || typeof movie !== "object") return null;
  const raw =
    movie.size_720_480 ||
    movie.size_644_414 ||
    movie.size_560_360 ||
    movie.size_476_306 ||
    null;
  if (!raw) return null;
  const affiliateId = env("DMM_AFFILIATE_ID");
  if (!affiliateId || String(raw).includes("affi_id=")) return raw;
  return `${String(raw).replace(/\/?$/, "/")}affi_id=${encodeURIComponent(affiliateId)}/`;
}

function durationOf(item) {
  const volume = Number.parseInt(String(item?.volume ?? ""), 10);
  return Number.isFinite(volume) && volume > 0 ? volume : null;
}

function parseFloors() {
  const raw =
    env("FANZA_SYNC_FLOORS") ||
    "doujin:digital_doujin,digital:videoa,digital:videoc";
  return raw
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const [service, floor] = part.split(":").map((value) => value.trim());
      return service && floor ? { service, floor } : null;
    })
    .filter(Boolean);
}

function parseDate(raw) {
  if (!raw) return null;
  const iso = String(raw).includes("T")
    ? String(raw)
    : String(raw).replace(" ", "T");
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function daysAgo(iso) {
  if (!iso) return 999;
  return Math.max(0, (Date.now() - new Date(iso).getTime()) / 86400000);
}

function freshness(publishedAt) {
  const days = daysAgo(publishedAt);
  if (days <= 1) return 20;
  if (days <= 3) return 18;
  if (days <= 7) return 15;
  if (days <= 14) return 11;
  if (days <= 30) return 8;
  return 4;
}

function sourceBonus(rank, type) {
  if (!rank || rank <= 0) return 4;
  const weights = {
    realtime: 18,
    daily: 16,
    weekly: 14,
    "2weeks": 12,
    monthly: 9,
    yearly: 6,
    new: 8,
    date: 10,
    rank: 14,
    review: 12,
    manual: 5,
  };
  const weight = weights[type ?? "manual"] ?? 5;
  return Math.max(0, weight - Math.log2(rank) * 2.2);
}

function reviewBonus(item) {
  const avg = Number(item?.review?.average);
  const count = Number(item?.review?.count);
  if (!Number.isFinite(avg) || avg <= 0) return 0;
  const volume = Number.isFinite(count) ? Math.min(6, Math.log1p(count) * 1.6) : 0;
  return Math.min(12, avg * 1.8 + volume);
}

function engagement(detail, affiliate) {
  const detailScore = Math.min(14, Math.log1p(detail) * 4.2);
  const affiliateScore = Math.min(24, Math.log1p(affiliate) * 7.2);
  return detailScore + affiliateScore;
}

function computeScore({ publishedAt, sourceRank, sourceRankType, sampleUrl, reviewItem, detail, affiliate }) {
  return Math.min(
    100,
    Math.round(
      28 +
        freshness(publishedAt) +
        sourceBonus(sourceRank, sourceRankType) +
        (sampleUrl ? 5 : 0) +
        reviewBonus(reviewItem) +
        engagement(detail, affiliate)
    )
  );
}

async function supabase(path, init = {}) {
  const url = env("NEXT_PUBLIC_SUPABASE_URL").replace(/\/$/, "");
  const secret = env("SUPABASE_SECRET_KEY");

  const response = await fetch(`${url}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: secret,
      Authorization: `Bearer ${secret}`,
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(init.headers ?? {}),
    },
  });

  const text = await response.text();
  if (!response.ok) {
    throw new Error(`Supabase ${response.status} ${path}: ${text.slice(0, 500)}`);
  }
  return text ? JSON.parse(text) : [];
}

async function fetchItems({ hits, offset, sort, service, floor }) {
  const params = new URLSearchParams({
    api_id: env("DMM_API_ID"),
    affiliate_id: env("DMM_AFFILIATE_ID"),
    site: env("FANZA_SYNC_SITE") || "FANZA",
    service,
    floor,
    hits: String(hits),
    offset: String(offset),
    sort,
    output: "json",
  });

  const response = await fetch(`${API_ENDPOINT}?${params.toString()}`, {
    headers: { Accept: "application/json" },
  });
  const text = await response.text();

  if (!response.ok) {
    throw new Error(`DMM API HTTP ${response.status}: ${text.slice(0, 400)}`);
  }

  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error("DMM API returned non-JSON.");
  }

  const result = json?.result;
  if (!result) {
    throw new Error("DMM API response missing result.");
  }

  if (result.status && Number(result.status) !== 200) {
    throw new Error(`DMM API status ${result.status}: ${result.message ?? "unknown error"}`);
  }

  const items = Array.isArray(result.items) ? result.items : [];
  return {
    items,
    total: Number(result.total_count ?? items.length),
  };
}

async function ensurePlatform() {
  const existing = await supabase(
    "platforms?select=id,slug&slug=eq.fanza&limit=1"
  );
  if (existing?.[0]?.id) return existing[0];

  const created = await supabase("platforms?on_conflict=slug", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=representation" },
    body: JSON.stringify([{ name: "FANZA", slug: "fanza" }]),
  });
  if (!created?.[0]?.id) throw new Error("Could not upsert FANZA platform.");
  return created[0];
}

async function upsertCreator(name) {
  const safeName = (name || "FANZAサークル").trim() || "FANZAサークル";
  const slug = slugify(`fanza-${safeName}`, hashSlug("fanza-creator", safeName));

  const rows = await supabase("creators?on_conflict=slug", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=representation" },
    body: JSON.stringify([
      {
        name: safeName,
        slug,
        is_active: true,
      },
    ]),
  });

  return rows?.[0]?.id ?? null;
}

async function upsertGenre(genre) {
  const name = String(genre?.name ?? "").trim();
  if (!name) return null;
  const idPart = genre?.id != null ? String(genre.id) : name;
  const slug = slugify(`fanza-${idPart}`, hashSlug("fanza-genre", `${idPart}:${name}`));

  const rows = await supabase("genres?on_conflict=slug", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=representation" },
    body: JSON.stringify([{ name, slug }]),
  });

  return rows?.[0]?.id ?? null;
}

async function replaceGenres(workId, genreIds) {
  await supabase(`work_genres?work_id=eq.${encodeURIComponent(workId)}`, {
    method: "DELETE",
    headers: { Prefer: "return=minimal" },
  });

  if (!genreIds.length) return;

  await supabase("work_genres", {
    method: "POST",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify(
      genreIds.map((genreId) => ({ work_id: workId, genre_id: genreId }))
    ),
  });
}

async function upsertWork(platformId, item, rank, sort, floor) {
  const contentId = String(item.content_id || item.product_id || "").trim();
  const title = String(item.title || "").trim();
  if (!contentId || !title) return null;

  const maker =
    firstInfo(item?.iteminfo?.maker) ||
    firstInfo(item?.iteminfo?.author) ||
    firstInfo(item?.iteminfo?.actress);
  const creatorId = await upsertCreator(maker?.name || "FANZAサークル");
  const slug = slugify(`fanza-${contentId}`, hashSlug("fanza", contentId));
  const publishedAt = parseDate(item.date);
  const sampleUrl = sampleOf(item);
  const price = parsePrice(item?.prices?.price);
  const listPrice = parsePrice(item?.prices?.list_price) ?? price;
  const ratingRaw = Number(item?.review?.average);
  const rating = Number.isFinite(ratingRaw) && ratingRaw > 0 ? ratingRaw : null;
  const imageUrl = imageOf(item);
  const affiliateUrl = item.affiliateURL || item.URL || null;
  const descriptionParts = [];
  if (maker?.name) descriptionParts.push(`サークル: ${maker.name}`);
  const genres = Array.isArray(item?.iteminfo?.genre) ? item.iteminfo.genre : [];
  if (genres.length) {
    descriptionParts.push(
      `ジャンル: ${genres
        .slice(0, 6)
        .map((g) => g.name)
        .filter(Boolean)
        .join(" / ")}`
    );
  }

  const score = computeScore({
    publishedAt,
    sourceRank: rank,
    sourceRankType: sort === "rank" ? "rank" : sort === "review" ? "review" : "date",
    sampleUrl,
    reviewItem: item,
    detail: 0,
    affiliate: 0,
  });

  const payload = {
    platform_id: platformId,
    creator_id: creatorId,
    external_id: contentId,
    slug,
    title,
    description: descriptionParts.join("\n") || null,
    image_url: imageUrl,
    affiliate_url: affiliateUrl,
    sample_url: sampleUrl,
    sample_embed_url: sampleUrl,
    duration_minutes: durationOf(item),
    floor_slug: floor,
    price,
    list_price: listPrice,
    rating,
    score,
    source_rank: rank,
    source_rank_type: sort,
    published_at: publishedAt,
    is_active: true,
    sale_ended: false,
    last_seen_at: new Date().toISOString(),
    price_fetched_at: new Date().toISOString(),
    is_indie: floor === "videoc",
    imported_manually: false,
  };

  let rows;
  try {
    rows = await supabase("works?on_conflict=slug", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=representation" },
      body: JSON.stringify([payload]),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (!/list_price|rating|sale_ended|last_seen_at|price_fetched_at/.test(message)) {
      throw error;
    }
    const {
      list_price: _listPrice,
      rating: _rating,
      sale_ended: _saleEnded,
      last_seen_at: _lastSeen,
      price_fetched_at: _priceFetched,
      ...legacy
    } = payload;
    rows = await supabase("works?on_conflict=slug", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=representation" },
      body: JSON.stringify([legacy]),
    });
  }

  const work = rows?.[0];
  if (!work?.id) return null;

  const genreIds = [];
  for (const genre of genres.slice(0, 8)) {
    const genreId = await upsertGenre(genre);
    if (genreId) genreIds.push(genreId);
  }
  await replaceGenres(work.id, genreIds);

  return work;
}

async function recalculateScores() {
  const works = await supabase(
    "works?select=id,title,published_at,source_rank,source_rank_type,sample_url,score&is_active=eq.true&limit=2000"
  );

  const since = new Date(Date.now() - 30 * 86400000).toISOString();
  let clicks = [];
  try {
    clicks = await supabase(
      `click_events?select=work_id,source,created_at&created_at=gte.${encodeURIComponent(since)}&limit=20000`
    );
  } catch (error) {
    console.warn(`[fanza-sync] click_events unavailable, scoring without engagement: ${error.message}`);
  }

  const map = new Map();
  for (const click of clicks ?? []) {
    const current = map.get(click.work_id) ?? { detail: 0, affiliate: 0 };
    if (click.source === "detail" || click.source === "view") current.detail += 1;
    if (click.source === "affiliate") current.affiliate += 1;
    map.set(click.work_id, current);
  }

  const scored = [];
  for (const work of works ?? []) {
    const c = map.get(work.id) ?? { detail: 0, affiliate: 0 };
    const score = computeScore({
      publishedAt: work.published_at,
      sourceRank: work.source_rank,
      sourceRankType: work.source_rank_type,
      sampleUrl: work.sample_url,
      reviewItem: null,
      detail: c.detail,
      affiliate: c.affiliate,
    });

    await supabase(`works?id=eq.${encodeURIComponent(work.id)}`, {
      method: "PATCH",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ score }),
    });

    scored.push({ id: work.id, title: work.title, score });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored;
}

async function rebuildDailyRankings(scored) {
  const today = new Date().toISOString().slice(0, 10);
  await supabase(`daily_rankings?ranking_date=eq.${today}`, {
    method: "DELETE",
    headers: { Prefer: "return=minimal" },
  });

  const top = scored.slice(0, 100).map((work, index) => ({
    ranking_date: today,
    rank: index + 1,
    work_id: work.id,
    score: work.score,
  }));

  if (!top.length) return 0;

  await supabase("daily_rankings", {
    method: "POST",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify(top),
  });

  return top.length;
}

async function main() {
  const missing = missingEnv();
  if (missing.length) {
    fail(
      `missing environment variables: ${missing.join(", ")}. Sync skipped.`
    );
  }

  const hits = clampInt(env("FANZA_SYNC_HITS"), 50, 1, 100);
  const startOffset = clampInt(env("FANZA_SYNC_OFFSET"), 1, 1, 50000);
  const pages = clampInt(env("FANZA_SYNC_PAGES"), 2, 1, 10);
  const sort = env("FANZA_SYNC_SORT") || "date";
  const floors = parseFloors();

  console.log(
    `[fanza-sync] start site=${env("FANZA_SYNC_SITE") || "FANZA"} floors=${floors
      .map((item) => `${item.service}:${item.floor}`)
      .join(",")} hits=${hits} offset=${startOffset} pages=${pages} sort=${sort}`
  );

  const platform = await ensurePlatform();
  let imported = 0;

  for (const target of floors) {
    let offset = startOffset;
    for (let page = 0; page < pages; page += 1) {
      const { items, total } = await fetchItems({
        hits,
        offset,
        sort,
        service: target.service,
        floor: target.floor,
      });
      console.log(
        `[fanza-sync] ${target.service}/${target.floor} fetched ${items.length} items (offset=${offset}, total=${total})`
      );

      if (!items.length) break;

      for (let i = 0; i < items.length; i += 1) {
        const rank = offset + i;
        try {
          const work = await upsertWork(
            platform.id,
            items[i],
            rank,
            sort,
            target.floor
          );
          if (work) imported += 1;
        } catch (error) {
          console.error(
            `[fanza-sync] item failed (${items[i]?.content_id ?? "unknown"}): ${error.message}`
          );
        }
      }

      offset += hits;
      if (offset > total) break;
    }
  }

  const hidden = await hideMissingFanzaWorks(platform.id);
  const scored = await recalculateScores();
  const ranked = await rebuildDailyRankings(scored);

  console.log(
    `[fanza-sync] done imported=${imported} hidden=${hidden} scored=${scored.length} daily_rankings=${ranked}`
  );
}

async function hideMissingFanzaWorks(platformId) {
  const staleBefore = new Date(Date.now() - 2 * 86400000).toISOString();
  let rows = [];
  try {
    rows = await supabase(
      `works?select=id,external_id,floor_slug&platform_id=eq.${encodeURIComponent(
        platformId
      )}&imported_manually=eq.false&is_active=eq.true&or=(last_seen_at.is.null,last_seen_at.lt.${encodeURIComponent(
        staleBefore
      )})&limit=20`
    );
  } catch (error) {
    console.warn(`[fanza-sync] skip sale-end check: ${error.message}`);
    return 0;
  }

  let hidden = 0;
  for (const work of rows ?? []) {
    const cid = String(work.external_id || "").trim();
    if (!cid) continue;
    const floor = work.floor_slug || "digital_doujin";
    const service = floor === "digital_doujin" ? "doujin" : "digital";
    try {
      const params = new URLSearchParams({
        api_id: env("DMM_API_ID"),
        affiliate_id: env("DMM_AFFILIATE_ID"),
        site: env("FANZA_SYNC_SITE") || "FANZA",
        service,
        floor,
        cid,
        hits: "1",
        output: "json",
      });
      const response = await fetch(`${API_ENDPOINT}?${params.toString()}`, {
        headers: { Accept: "application/json" },
      });
      const json = await response.json();
      const items = Array.isArray(json?.result?.items) ? json.result.items : [];
      if (!items.length) {
        await supabase(`works?id=eq.${encodeURIComponent(work.id)}`, {
          method: "PATCH",
          headers: { Prefer: "return=minimal" },
          body: JSON.stringify({ is_active: false, sale_ended: true }),
        });
        hidden += 1;
      } else {
        await supabase(`works?id=eq.${encodeURIComponent(work.id)}`, {
          method: "PATCH",
          headers: { Prefer: "return=minimal" },
          body: JSON.stringify({
            last_seen_at: new Date().toISOString(),
            is_active: true,
            sale_ended: false,
          }),
        });
      }
    } catch (error) {
      console.warn(`[fanza-sync] sale-end check failed (${cid}): ${error.message}`);
    }
  }
  return hidden;
}

main().catch((error) => {
  fail(error instanceof Error ? error.message : String(error));
});
