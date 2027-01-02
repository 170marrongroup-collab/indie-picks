import type { Metadata } from "next";
import Link from "next/link";
import { WorkCard } from "@/components/WorkCard";
import { getSaleWorks } from "@/lib/supabase";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "今日の値下げ",
  description: "今日価格が下がったFANZA作品をまとめて確認できます。",
  alternates: { canonical: absoluteUrl("/sale/today") },
  openGraph: {
    title: "今日の値下げ | H-IT",
    description: "今日値下げされた作品。買うタイミングを逃さないための一覧です。",
    url: absoluteUrl("/sale/today"),
  },
};

export default async function SaleTodayPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? 1) || 1);
  const limit = 24;
  const works = await getSaleWorks({
    mode: "today",
    sort: "discount",
    offset: (page - 1) * limit,
    limit,
  });

  return (
    <main className="wrap page salePage">
      <p className="kicker">PRICE DROP</p>
      <h1>今日の値下げ</h1>
      <p className="lead">前回確認時より価格が下がった作品です。</p>
      <div className="saleTabs">
        <Link href="/sale">セール中</Link>
        <Link href="/sale/today" className="active">今日の値下げ</Link>
        <Link href="/sale/ending">終了間近</Link>
      </div>
      {works.length ? (
        <div className="grid">
          {works.map((work) => (
            <WorkCard key={work.id} work={work} />
          ))}
        </div>
      ) : (
        <p className="lead">今日値下げされた作品を準備中です。</p>
      )}
    </main>
  );
}
