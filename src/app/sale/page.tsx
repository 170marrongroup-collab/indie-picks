import type { Metadata } from "next";
import Link from "next/link";
import { WorkCard } from "@/components/WorkCard";
import { getSaleWorks } from "@/lib/supabase";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "セール中の作品",
  description: "FANZAで値下げ中の作品を、割引率・終了間近・人気順で探せます。",
  alternates: { canonical: absoluteUrl("/sale") },
  openGraph: {
    title: "セール中の作品 | H-IT",
    description: "今買う理由がわかる、FANZAセール中の作品一覧。",
    url: absoluteUrl("/sale"),
  },
};

export default async function SalePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const sort = params.sort === "ending" || params.sort === "popular" ? params.sort : "discount";
  const page = Math.max(1, Number(params.page ?? 1) || 1);
  const limit = 24;
  const works = await getSaleWorks({
    mode: "sale",
    sort,
    offset: (page - 1) * limit,
    limit,
  });

  return (
    <main className="wrap page salePage">
      <p className="kicker">SALE</p>
      <h1>セール中の作品</h1>
      <p className="lead">割引率、終了までの時間、レビューから、今買う理由を確認できます。</p>
      <div className="saleTabs">
        <Link href="/sale" className={sort === "discount" ? "active" : ""}>割引率順</Link>
        <Link href="/sale?sort=ending" className={sort === "ending" ? "active" : ""}>終了間近</Link>
        <Link href="/sale?sort=popular" className={sort === "popular" ? "active" : ""}>人気順</Link>
        <Link href="/sale/today">今日の値下げ</Link>
        <Link href="/sale/ending">終了間近だけ</Link>
      </div>
      {works.length ? (
        <div className="grid">
          {works.map((work, index) => (
            <WorkCard key={work.id} work={work} rank={index + 1} />
          ))}
        </div>
      ) : (
        <p className="lead">セール中の作品を準備中です。</p>
      )}
      {works.length >= limit ? (
        <p style={{ marginTop: 18 }}>
          <a href={`/sale?sort=${sort}&page=${page + 1}`}>もっと見る</a>
        </p>
      ) : null}
    </main>
  );
}
