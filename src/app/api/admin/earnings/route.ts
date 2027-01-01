import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SECRET_KEY = process.env.SUPABASE_SECRET_KEY;

export async function POST(request: Request) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) {
    return NextResponse.json({ error: "Supabase env is missing." }, { status: 500 });
  }

  const body = (await request.json()) as {
    month?: string;
    platform?: string;
    amountYen?: number;
    note?: string;
  };

  const month = typeof body.month === "string" ? body.month.slice(0, 10) : "";
  const platform = typeof body.platform === "string" ? body.platform.trim() : "";
  const amountYen = Number(body.amountYen);
  if (!/^\d{4}-\d{2}-01$/.test(month) || !platform || !Number.isFinite(amountYen)) {
    return NextResponse.json({ error: "入力内容を確認してください。" }, { status: 400 });
  }

  const response = await fetch(
    `${SUPABASE_URL.replace(/\/$/, "")}/rest/v1/platform_earnings?on_conflict=month,platform`,
    {
      method: "POST",
      headers: {
        apikey: SUPABASE_SECRET_KEY,
        Authorization: `Bearer ${SUPABASE_SECRET_KEY}`,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=minimal",
      },
      body: JSON.stringify([
        {
          month,
          platform,
          amount_yen: Math.round(amountYen),
          note: typeof body.note === "string" ? body.note.slice(0, 200) : null,
        },
      ]),
      cache: "no-store",
    }
  );

  if (!response.ok) {
    return NextResponse.json(
      { error: "確定報酬の保存に失敗しました。schema.sql を再実行してください。" },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
