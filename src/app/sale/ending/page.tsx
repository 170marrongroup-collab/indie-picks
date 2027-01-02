import type { Metadata } from "next";
import Link from "next/link";
import { WorkCard } from "@/components/WorkCard";
import { getSaleWorks } from "@/lib/supabase";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "終了間近のセール",
  description: "まもなく終わるFANZAセール作品を、終了が近い順に紹介します。",
  alternates: { canonical: absoluteUrl("/sale/ending") },
  openGraph: {
    title: "終了間近のセール | H-IT",
    description: "セール終了が近い作品。あと何日かを確認して選べます。",
    url: absoluteUrl("/sale/ending"),
  },
};

export default async function SaleEndingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? 1) || 1);
  const limit = 24;
  const works = await getSaleWorks({
    mode: "ending",
    sort: "ending",
    offset: (page - 1) * limit,
    limit,
  });

  return (
    <main className="wrap page salePage">
      <p className="kicker">ENDING SOON</p>
      <h1>終了間近のセール</h1>
      <p className="lead">終了まで3日以内のセール作品です。</p>
      <div className="saleTabs">
        <Link href="/sale">セール中</Link>
        <Link href="/sale/today">今日の値下げ</Link>
        <Link href="/sale/ending" className="active">終了間近</Link>
      </div>
      {works.length ? (
        <div className="grid">
          {works.map((work) => (
            <WorkCard key={work.id} work={work} />
          ))}
        </div>
      ) : (
        <p className="lead">終了間近のセール作品を準備中です。</p>
      )}
    </main>
  );
}
