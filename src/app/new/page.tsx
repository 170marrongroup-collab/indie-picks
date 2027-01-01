import type { Metadata } from "next";
import { WorkCard } from "@/components/WorkCard";
import { getLatestWorks } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "新着作品",
  description: "H-ITに登録された最新の個人・同人作品を新しい順に紹介します。",
};

export default async function Page() {
  const works = await getLatestWorks(24);

  return (
    <main className="wrap page">
      <p className="kicker">NEW RELEASES</p>
      <h1>新着作品</h1>
      <p className="lead">登録された最新作品を、公開日の新しい順で表示しています。</p>

      {works.length > 0 ? (
        <div className="grid">
          {works.map((work) => (
            <WorkCard key={work.id} work={work} />
          ))}
        </div>
      ) : (
        <p className="lead">新着作品を準備中です。</p>
      )}
    </main>
  );
}
