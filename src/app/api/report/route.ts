import { NextResponse } from "next/server";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SECRET_KEY = process.env.SUPABASE_SECRET_KEY;
const KINDS = new Set(["takedown", "rights", "nonconsent"]);

function text(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const data = body as Record<string, unknown>;
  const kind = text(data.kind, 40);
  const message = text(data.message, 4000);
  if (!KINDS.has(kind) || message.length < 10) {
    return NextResponse.json({ error: "入力内容を確認してください。" }, { status: 400 });
  }

  if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) {
    return NextResponse.json({ error: "Mail fallback." }, { status: 503 });
  }

  const response = await fetch(
    `${SUPABASE_URL.replace(/\/$/, "")}/rest/v1/content_reports`,
    {
      method: "POST",
      headers: {
        apikey: SUPABASE_SECRET_KEY,
        Authorization: `Bearer ${SUPABASE_SECRET_KEY}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        kind,
        name: text(data.name, 120) || null,
        email: text(data.email, 180) || null,
        work_url: text(data.workUrl, 400) || null,
        message,
      }),
      cache: "no-store",
    }
  );

  if (!response.ok) {
    return NextResponse.json({ error: "Mail fallback." }, { status: 503 });
  }

  return NextResponse.json({ ok: true });
}
