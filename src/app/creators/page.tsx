import type { Metadata } from "next";
import { CreatorCard } from "@/components/CreatorCard";
import { getCreators, getMyFansCreators } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "クリエイター",
  description: "個人クリエイター・同人サークルを探せます。",
};

export default async function CreatorsPage() {
  const [creators, myfans] = await Promise.all([
    getCreators(),
    getMyFansCreators(12),
  ]);

  return (
    <main className="creatorHub">
      <section className="creatorHubHero">
        <div className="wrap">
          <p className="kicker">CREATOR DISCOVERY</p>
          <h1>クリエイターを見つける</h1>
          <p className="creatorHubLead">
            MyFansクリエイターは手動登録です。画像は掲載許可がある場合のみ表示し、ない場合は文字カードで紹介します。
          </p>
        </div>
      </section>

      <section className="creatorHubSection wrap">
        <div className="discoveryShelfHead">
          <div>
            <p className="kicker">MYFANS</p>
            <h2>MyFansクリエイター</h2>
          </div>
        </div>
        <p className="shelfNote">【PR】リンク先はアフィリエイト広告です。</p>
        {myfans.length ? (
          <div className="creatorVideoGrid">
            {myfans.map((creator, index) => (
              <CreatorCard key={creator.id} creator={creator} rank={index + 1} />
            ))}
          </div>
        ) : (
          <div className="creatorEmpty">MyFansクリエイターを準備中です。</div>
        )}
      </section>

      <section className="creatorHubSection wrap">
        <div className="discoveryShelfHead">
          <div>
            <p className="kicker">ALL CREATORS</p>
            <h2>クリエイター一覧</h2>
          </div>
        </div>
        <div className="creatorVideoGrid">
          {creators.map((creator) => (
            <CreatorCard key={creator.id} creator={creator} />
          ))}
        </div>
      </section>
    </main>
  );
}
