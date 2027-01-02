import { NextResponse } from "next/server";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SECRET_KEY = process.env.SUPABASE_SECRET_KEY;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SOURCES = new Set(["detail", "affiliate", "view"]);

function text(value: unknown, max = 180) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, max);
}

async function insertEvent(payload: Record<string, unknown>) {
  return fetch(`${SUPABASE_URL!.replace(/\/$/, "")}/rest/v1/click_events`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_SECRET_KEY!,
      Authorization: `Bearer ${SUPABASE_SECRET_KEY!}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });
}

export async function POST(request: Request) {
  if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) {
    return new NextResponse(null, { status: 204 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const data = body as Record<string, unknown>;
  const workId = typeof data.workId === "string" ? data.workId : "";
  const creatorId = typeof data.creatorId === "string" ? data.creatorId : "";
  const source = typeof data.source === "string" ? data.source : "";

  if (workId && !UUID_RE.test(workId)) {
    return NextResponse.json({ error: "Invalid workId." }, { status: 400 });
  }
  if (creatorId && !UUID_RE.test(creatorId)) {
    return NextResponse.json({ error: "Invalid creatorId." }, { status: 400 });
  }
  if (!workId && !creatorId) {
    return NextResponse.json({ error: "Missing workId." }, { status: 400 });
  }
  if (!SOURCES.has(source)) {
    return NextResponse.json({ error: "Invalid source." }, { status: 400 });
  }

  const payload: Record<string, unknown> = {
    work_id: workId || null,
    source,
    referrer: request.headers.get("referer"),
    user_agent: request.headers.get("user-agent"),
    utm_source: text(data.utm_source, 80),
    utm_medium: text(data.utm_medium, 80),
    utm_campaign: text(data.utm_campaign, 80),
    landing_path: text(data.landing_path, 240),
    creator_id: creatorId || null,
  };

  let response = await insertEvent(payload);

  if (!response.ok) {
    const firstError = await response.text();
    const fallbackSource = source === "view" ? "detail" : source;
    if (!workId) {
      console.error("click_events insert failed:", response.status, firstError);
      return new NextResponse(null, { status: 204 });
    }
    response = await insertEvent({
      work_id: workId,
      source: fallbackSource === "view" ? "detail" : fallbackSource,
      referrer: request.headers.get("referer"),
      user_agent: request.headers.get("user-agent"),
    });
    if (!response.ok) {
      const textError = await response.text();
      console.error("click_events insert failed:", response.status, textError);
      return NextResponse.json({ error: "Could not record click." }, { status: 500 });
    }
  }

  return new NextResponse(null, { status: 204 });
}
