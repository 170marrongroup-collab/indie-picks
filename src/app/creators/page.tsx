import type { Metadata } from "next";
import Link from "next/link";
import { getCreators } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "クリエイター",
  description: "個人クリエイター・同人サークルを探せます。",
};

export default async function CreatorsPage() {
  const creators = await getCreators();
  const ranked = creators.slice(0, 12);
  const newcomers = creators.slice().reverse().slice(0, 12);

  return (
    <main className="creatorHub">
      <section className="creatorHubHero">
        <div className="wrap">
          <p className="kicker">CREATOR DISCOVERY</p>
          <h1>クリエイターを見つける</h1>
          <p className="creatorHubLead">
            人気・新人から、気になる個人クリエイターや同人サークルを発見できます。
          </p>

          <div className="creatorHubBadges">
            <span className="creatorPlatform active">MyFans</span>
            <span className="creatorPlatform active">FANZA</span>
            <span className="creatorPlatform active">Pcolle</span>
            <span className="creatorPlatform active">FC2</span>
          </div>
        </div>
      </section>

      <section className="creatorHubSection wrap">
        <div className="discoveryShelfHead">
          <div>
            <p className="kicker">CREATOR RANKING</p>
            <h2>クリエイター一覧</h2>
          </div>
        </div>

        {ranked.length > 0 ? (
          <div className="creatorHubGrid">
            {ranked.map((creator, index) => (
              <article className="creatorHubCard" key={creator.id}>
                <Link href={`/creators/${creator.slug}`}>
                  <div className="creatorHubAvatar">
                    <span>{creator.name.slice(0, 1).toUpperCase()}</span>
                    <b>#{index + 1}</b>
                  </div>
                  <div className="creatorHubCardBody">
                    <h3>{creator.name}</h3>
                    <p>{creator.description ?? "プロフィール情報を準備中です。"}</p>
                    <span className="creatorHubCta">プロフィールを見る →</span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="creatorEmpty">
            <strong>クリエイター情報を準備中です。</strong>
            <p>作品を登録すると、ここに一覧が表示されます。</p>
          </div>
        )}
      </section>

      <section className="creatorHubSection creatorHubSoft">
        <div className="wrap">
          <div className="discoveryShelfHead">
            <div>
              <p className="kicker">NEW FACES</p>
              <h2>最近追加されたクリエイター</h2>
            </div>
          </div>

          <div className="creatorHorizontal">
            {newcomers.map((creator) => (
              <Link
                href={`/creators/${creator.slug}`}
                className="creatorMiniProfile"
                key={`new-${creator.id}`}
              >
                <div className="creatorMiniAvatar">
                  {creator.name.slice(0, 1).toUpperCase()}
                </div>
                <strong>{creator.name}</strong>
                <span className="creatorCta">プロフィールを見る →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
