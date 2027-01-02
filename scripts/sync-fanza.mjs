#!/usr/bin/env node
/**
 * FANZA catalog sync via DMM Affiliate API v3 ItemList.
 * Upserts works/creators/genres into Supabase and rebuilds daily rankings.
 *
 * Required env:
 *   DMM_API_ID, DMM_AFFILIATE_ID,
 *   NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY
 *
 * Modes:
 *   FANZA_SYNC_MODE=incremental (default) or backfill
 */

const API_ENDPOINT = "https://api.dmm.com/affiliate/v3/ItemList";
const startedAt = Date.now();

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

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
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

function asList(value) {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function imageOf(item) {
  return item?.imageURL?.large || item?.imageURL?.list || item?.imageURL?.small || null;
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

function parseSorts(mode) {
  const raw = env("FANZA_SYNC_SORTS") || env("FANZA_SYNC_SORT") || (mode === "backfill" ? "date,rank,review" : "date,rank,review");
  return raw
    .split(",")
    .map((value) => value.trim())
    .filter((value) => ["date", "rank", "review", "price", "-price"].includes(value));
}

function parseDate(raw) {
  if (!raw) return null;
  const text = String(raw).trim();
  if (!text) return null;
  if (/Z$|[+-]\d{2}:\d{2}$/.test(text)) {
    const date = new Date(text);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
  }
  const normalized = text.includes("T") ? text : text.replace(" ", "T");
  const date = new Date(`${normalized}+09:00`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function campaignOf(item) {
  const campaigns = asList(item?.campaign);
  const now = Date.now();
  for (const campaign of campaigns) {
    if (!campaign || typeof campaign !== "object") continue;
    const starts = parseDate(campaign.date_begin);
    const ends = parseDate(campaign.date_end);
    if (ends && new Date(ends).getTime() < now) continue;
    if (starts && new Date(starts).getTime() > now + 86400000) continue;
    return {
      title: campaign.title ? String(campaign.title) : null,
      starts,
      ends,
    };
  }
  return { title: null, starts: null, ends: null };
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

function discountPercent(price, listPrice) {
  if (!price || !listPrice || listPrice <= price) return null;
  return Math.round((1 - price / listPrice) * 100);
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

let lastApiAt = 0;

async function fetchItems({ hits, offset, sort, service, floor, cid }) {
  const minInterval = clampInt(env("FANZA_SYNC_INTERVAL_MS"), 1100, 400, 5000);
  const wait = lastApiAt + minInterval - Date.now();
  if (wait > 0) await sleep(wait);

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
  if (cid) params.set("cid", cid);

  let lastError = null;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    lastApiAt = Date.now();
    const response = await fetch(`${API_ENDPOINT}?${params.toString()}`, {
      headers: { Accept: "application/json" },
    });
    const text = await response.text();
    if (response.status === 429 || response.status >= 500) {
      lastError = new Error(`DMM API HTTP ${response.status}: ${text.slice(0, 200)}`);
      await sleep(2000 * (attempt + 1));
      continue;
    }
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
    if (!result) throw new Error("DMM API response missing result.");
    if (result.status && Number(result.status) !== 200) {
      throw new Error(`DMM API status ${result.status}: ${result.message ?? "unknown error"}`);
    }
    const items = Array.isArray(result.items) ? result.items : [];
    return { items, total: Number(result.total_count ?? items.length) };
  }
  throw lastError ?? new Error("DMM API retry exhausted.");
}

async function ensurePlatform() {
  const existing = await supabase("platforms?select=id,slug&slug=eq.fanza&limit=1");
  if (existing?.[0]?.id) return existing[0];
  const created = await supabase("platforms?on_conflict=slug", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=representation" },
    body: JSON.stringify([{ name: "FANZA", slug: "fanza" }]),
  });
  if (!created?.[0]?.id) throw new Error("Could not upsert FANZA platform.");
  return created[0];
}

const creatorCache = new Map();
const genreCache = new Map();

async function upsertCreator(name, kind = "creator") {
  const safeName = (name || "FANZAサークル").trim() || "FANZAサークル";
  const cacheKey = `${kind}:${safeName}`;
  if (creatorCache.has(cacheKey)) return creatorCache.get(cacheKey);
  const slug = slugify(`fanza-${kind}-${safeName}`, hashSlug(`fanza-${kind}`, safeName));
  const payload = { name: safeName, slug, is_active: true, kind, platform_slug: "fanza" };
  let rows;
  try {
    rows = await supabase("creators?on_conflict=slug", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=representation" },
      body: JSON.stringify([payload]),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (!/kind|platform_slug/.test(message)) throw error;
    rows = await supabase("creators?on_conflict=slug", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=representation" },
      body: JSON.stringify([{ name: safeName, slug, is_active: true }]),
    });
  }
  const id = rows?.[0]?.id ?? null;
  creatorCache.set(cacheKey, id);
  return id;
}

async function upsertGenre(genre) {
  const name = String(genre?.name ?? "").trim();
  if (!name) return null;
  const idPart = genre?.id != null ? String(genre.id) : name;
  if (genreCache.has(idPart)) return genreCache.get(idPart);
  const slug = slugify(`fanza-${idPart}`, hashSlug("fanza-genre", `${idPart}:${name}`));
  const rows = await supabase("genres?on_conflict=slug", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=representation" },
    body: JSON.stringify([{ name, slug }]),
  });
  const id = rows?.[0]?.id ?? null;
  genreCache.set(idPart, id);
  return id;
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
    body: JSON.stringify(genreIds.map((genreId) => ({ work_id: workId, genre_id: genreId }))),
  });
}

async function replaceWorkCreators(workId, links) {
  try {
    await supabase(`work_creators?work_id=eq.${encodeURIComponent(workId)}`, {
      method: "DELETE",
      headers: { Prefer: "return=minimal" },
    });
    if (!links.length) return;
    await supabase("work_creators", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify(links),
    });
  } catch (error) {
    console.warn(`[fanza-sync] work_creators skipped: ${error.message}`);
  }
}

async function recordPriceHistory(workId, price, listPrice, previousPrice) {
  if (price == null) return { lowest: previousPrice ?? price, droppedAt: null, previous: previousPrice };
  let lowest = price;
  let droppedAt = null;
  try {
    const history = await supabase(
      `work_price_history?select=price,recorded_at&work_id=eq.${encodeURIComponent(workId)}&order=recorded_at.desc&limit=1`
    );
    const last = history?.[0];
    if (!last || last.price !== price) {
      await supabase("work_price_history", {
        method: "POST",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify([{ work_id: workId, price, list_price: listPrice }]),
      });
    }
    const all = await supabase(
      `work_price_history?select=price&work_id=eq.${encodeURIComponent(workId)}&order=price.asc&limit=1`
    );
    lowest = all?.[0]?.price ?? price;
    if (previousPrice != null && price < previousPrice) droppedAt = new Date().toISOString();
  } catch (error) {
    console.warn(`[fanza-sync] price history skipped: ${error.message}`);
    if (previousPrice != null && price < previousPrice) droppedAt = new Date().toISOString();
    lowest = previousPrice != null ? Math.min(previousPrice, price) : price;
  }
  return { lowest, droppedAt, previous: previousPrice ?? price };
}

function relatedPeople(item, floor) {
  const maker = firstInfo(item?.iteminfo?.maker);
  const author = firstInfo(item?.iteminfo?.author);
  const actress = firstInfo(item?.iteminfo?.actress);
  const series = firstInfo(item?.iteminfo?.series);
  const primary =
    floor === "digital_doujin"
      ? maker || author || actress
      : actress || maker || author;
  const extras = [];
  if (maker?.name) extras.push({ name: maker.name, kind: floor === "digital_doujin" ? "circle" : "maker" });
  if (author?.name) extras.push({ name: author.name, kind: "creator" });
  for (const person of asList(item?.iteminfo?.actress).slice(0, 4)) {
    if (person?.name) extras.push({ name: person.name, kind: "actress" });
  }
  if (series?.name) extras.push({ name: series.name, kind: "series" });
  return { primary, extras };
}

async function upsertWork(platformId, item, rank, sort, floor) {
  const contentId = String(item.content_id || item.product_id || "").trim();
  const title = String(item.title || "").trim();
  if (!contentId || !title) return null;

  const { primary, extras } = relatedPeople(item, floor);
  const creatorId = await upsertCreator(
    primary?.name || "FANZAサークル",
    floor === "digital_doujin" ? "circle" : primary === firstInfo(item?.iteminfo?.actress) ? "actress" : "maker"
  );
  const slug = slugify(`fanza-${contentId}`, hashSlug("fanza", contentId));
  const publishedAt = parseDate(item.date);
  const sampleUrl = sampleOf(item);
  const price = parsePrice(item?.prices?.price);
  const listPrice = parsePrice(item?.prices?.list_price) ?? price;
  const ratingRaw = Number(item?.review?.average);
  const rating = Number.isFinite(ratingRaw) && ratingRaw > 0 ? ratingRaw : null;
  const reviewCountRaw = Number(item?.review?.count);
  const reviewCount = Number.isFinite(reviewCountRaw) && reviewCountRaw > 0 ? reviewCountRaw : null;
  const campaign = campaignOf(item);
  const imageUrl = imageOf(item);
  const affiliateUrl = item.affiliateURL || item.URL || null;
  const genres = Array.isArray(item?.iteminfo?.genre) ? item.iteminfo.genre : [];
  const descriptionParts = [];
  if (primary?.name) descriptionParts.push(`サークル: ${primary.name}`);
  if (genres.length) {
    descriptionParts.push(
      `ジャンル: ${genres.slice(0, 6).map((g) => g.name).filter(Boolean).join(" / ")}`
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

  let previousPrice = null;
  try {
    const existing = await supabase(
      `works?select=id,price,lowest_price,previous_price,price_dropped_at&slug=eq.${encodeURIComponent(slug)}&limit=1`
    );
    previousPrice = existing?.[0]?.price ?? null;
  } catch {
    previousPrice = null;
  }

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
    review_count: reviewCount,
    campaign_title: campaign.title,
    sale_starts_at: campaign.starts,
    sale_ends_at: campaign.ends,
    discount_percent: discountPercent(price, listPrice),
    previous_price: previousPrice,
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
    if (!/list_price|rating|sale_ended|last_seen_at|price_fetched_at|review_count|campaign_title|sale_starts_at|discount_percent|previous_price/.test(message)) {
      throw error;
    }
    const legacy = {
      platform_id: payload.platform_id,
      creator_id: payload.creator_id,
      external_id: payload.external_id,
      slug: payload.slug,
      title: payload.title,
      description: payload.description,
      image_url: payload.image_url,
      affiliate_url: payload.affiliate_url,
      sample_url: payload.sample_url,
      sample_embed_url: payload.sample_embed_url,
      duration_minutes: payload.duration_minutes,
      floor_slug: payload.floor_slug,
      price: payload.price,
      score: payload.score,
      source_rank: payload.source_rank,
      source_rank_type: payload.source_rank_type,
      published_at: payload.published_at,
      is_active: true,
      is_indie: payload.is_indie,
      imported_manually: false,
    };
    rows = await supabase("works?on_conflict=slug", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=representation" },
      body: JSON.stringify([legacy]),
    });
  }

  const work = rows?.[0];
  if (!work?.id) return null;

  const history = await recordPriceHistory(work.id, price, listPrice, previousPrice);
  try {
    await supabase(`works?id=eq.${encodeURIComponent(work.id)}`, {
      method: "PATCH",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({
        lowest_price: history.lowest,
        previous_price: previousPrice,
        price_dropped_at: history.droppedAt ?? work.price_dropped_at ?? null,
      }),
    });
  } catch {
    // columns may not exist until schema re-run
  }

  const genreIds = [];
  for (const genre of genres.slice(0, 8)) {
    const genreId = await upsertGenre(genre);
    if (genreId) genreIds.push(genreId);
  }
  await replaceGenres(work.id, genreIds);

  const links = [];
  const seen = new Set();
  for (const extra of extras) {
    const id = await upsertCreator(extra.name, extra.kind);
    if (!id || seen.has(`${id}:${extra.kind}`)) continue;
    seen.add(`${id}:${extra.kind}`);
    links.push({ work_id: work.id, creator_id: id, role: extra.kind });
  }
  await replaceWorkCreators(work.id, links);

  return work;
}

async function recalculateScores(limit) {
  const works = await supabase(
    `works?select=id,title,published_at,source_rank,source_rank_type,sample_url,score,rating,review_count&is_active=eq.true&order=updated_at.desc.nullslast&limit=${limit}`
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
      reviewItem: { review: { average: work.rating, count: work.review_count } },
      detail: c.detail,
      affiliate: c.affiliate,
    });
    if (Number(work.score) !== score) {
      await supabase(`works?id=eq.${encodeURIComponent(work.id)}`, {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ score }),
      });
    }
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

async function hideMissingFanzaWorks(platformId, limit) {
  const staleBefore = new Date(Date.now() - 2 * 86400000).toISOString();
  let rows = [];
  try {
    rows = await supabase(
      `works?select=id,external_id,floor_slug&platform_id=eq.${encodeURIComponent(
        platformId
      )}&imported_manually=eq.false&is_active=eq.true&or=(last_seen_at.is.null,last_seen_at.lt.${encodeURIComponent(
        staleBefore
      )})&limit=${limit}`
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
      const { items } = await fetchItems({
        hits: 1,
        offset: 1,
        sort: "date",
        service,
        floor,
        cid,
      });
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

function timeLeft(maxMs) {
  return maxMs - (Date.now() - startedAt);
}

async function main() {
  const missing = missingEnv();
  if (missing.length) {
    fail(`missing environment variables: ${missing.join(", ")}. Sync skipped.`);
  }

  const mode = env("FANZA_SYNC_MODE") === "backfill" ? "backfill" : "incremental";
  const hits = clampInt(env("FANZA_SYNC_HITS"), 100, 1, 100);
  const startOffset = clampInt(env("FANZA_SYNC_OFFSET"), 1, 1, 50000);
  const pages = clampInt(env("FANZA_SYNC_PAGES"), mode === "backfill" ? 20 : 4, 1, mode === "backfill" ? 80 : 12);
  const maxItems = clampInt(env("FANZA_SYNC_MAX_ITEMS"), mode === "backfill" ? 4000 : 1800, 50, 12000);
  const maxMs = clampInt(env("FANZA_SYNC_MAX_MS"), mode === "backfill" ? 45 * 60 * 1000 : 12 * 60 * 1000, 60000, 55 * 60 * 1000);
  const sorts = parseSorts(mode);
  const floors = parseFloors();

  console.log(
    `[fanza-sync] start mode=${mode} floors=${floors.map((item) => `${item.service}:${item.floor}`).join(",")} sorts=${sorts.join(",")} hits=${hits} pages=${pages} maxItems=${maxItems}`
  );

  const platform = await ensurePlatform();
  const seen = new Set();
  let imported = 0;
  let stoppedEarly = false;

  outer: for (const target of floors) {
    for (const sort of sorts) {
      let offset = startOffset;
      for (let page = 0; page < pages; page += 1) {
        if (imported >= maxItems || timeLeft(maxMs) < 45000) {
          stoppedEarly = true;
          break outer;
        }
        const { items, total } = await fetchItems({
          hits,
          offset,
          sort,
          service: target.service,
          floor: target.floor,
        });
        console.log(
          `[fanza-sync] ${target.service}/${target.floor} sort=${sort} fetched ${items.length} items (offset=${offset}, total=${total})`
        );
        if (!items.length) break;

        for (let i = 0; i < items.length; i += 1) {
          const contentId = String(items[i]?.content_id || items[i]?.product_id || "");
          if (contentId && seen.has(contentId) && mode !== "backfill") {
            continue;
          }
          if (contentId) seen.add(contentId);
          try {
            const work = await upsertWork(platform.id, items[i], offset + i, sort, target.floor);
            if (work) imported += 1;
          } catch (error) {
            console.error(`[fanza-sync] item failed (${contentId || "unknown"}): ${error.message}`);
          }
          if (imported >= maxItems) {
            stoppedEarly = true;
            break outer;
          }
        }

        offset += hits;
        if (offset > total || offset > 50000) break;
      }
    }
  }

  const hidden = mode === "backfill" ? 0 : await hideMissingFanzaWorks(platform.id, 30);
  const scored = await recalculateScores(mode === "backfill" ? 800 : 1500);
  const ranked = await rebuildDailyRankings(scored);

  console.log(
    `[fanza-sync] done mode=${mode} imported=${imported} unique=${seen.size} hidden=${hidden} scored=${scored.length} daily_rankings=${ranked} stoppedEarly=${stoppedEarly}`
  );
}

main().catch((error) => {
  fail(error instanceof Error ? error.message : String(error));
});
