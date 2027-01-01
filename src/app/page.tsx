import Link from "next/link";
import { TrackedLink } from "@/components/TrackedLink";
import { FreeSampleRanking } from "@/components/FreeSampleRanking";
import { FeaturedGenreRanking } from "@/components/FeaturedGenreRanking";
import { PcolleRanking } from "@/components/PcolleRanking";
import { SensitiveThumb } from "@/components/SensitiveThumb";
import {
  getCreators,
  getIndieTopWorks,
  getLatestWorks,
  getTopWorks,
  type Work,
} from "@/lib/supabase";

function CompactWorkCard({
  work,
  rank,
  badge,
}: {
  work: Work;
  rank?: number;
  badge?: string;
}) {
  return (
    <TrackedLink
      workId={work.id}
      source="detail"
      href={`/work/${work.slug}`}
      className="discoveryWorkCard"
    >
      <div className={`discoveryThumb ${work.imageUrl ? "hasImage" : ""}`}>
        <SensitiveThumb
          src={work.imageUrl}
          alt={work.title}
          sizes="(max-width: 700px) 46vw, 220px"
          className="discoveryWorkImage"
        />
        {rank ? <span className="rankPill">#{rank}</span> : null}
        {badge ? <span className="contentPill">{badge}</span> : null}
        <span className="sourcePill">{work.platform}</span>
      </div>

      <div className="discoveryWorkBody">
        <h3>{work.title}</h3>
        <p>{work.creator}</p>
        <div className="discoveryMeta">
          <span>H-IT SCORE</span>
          <b>{work.score}</b>
        </div>
      </div>
    </TrackedLink>
  );
}

function Shelf({
  eyebrow,
  title,
  href,
  children,
}: {
  eyebrow: string;
  title: string;
  href: string;
  children: React.ReactNode;
}) {
  return (
    <section className="discoveryShelf wrap">
      <div className="discoveryShelfHead">
        <div>
          <p className="kicker">{eyebrow}</p>
          <h2>{title}</h2>
        </div>
        <Link href={href}>もっと見る →</Link>
      </div>
      {children}
    </section>
  );
}

export default async function Home() {
  const [indieRanking, ranking, latest, creators] = await Promise.all([
    getIndieTopWorks(10),
    getTopWorks(8),
    getLatestWorks(8),
    getCreators(),
  ]);

  const creatorPreview = creators.slice(0, 8);
  const myfansWorks = latest.filter((work) => work.platformSlug === "myfans");

  return (
    <main className="discoveryHome">
      <section className="compactHero">
        <div className="wrap">
          <p className="kicker">H-ITEM TREND</p>
          <h1>個人発信の作品を、スマホで見つける</h1>
          <p className="lead">
            同人・個人撮影・ファンクラブを横断して、今見たい作品とクリエイターを発見。
          </p>

          <div className="serviceMiniBadges">
            <span className="live">FANZA</span>
            <span className="live">Pcolle</span>
            <span className="live">FC2</span>
            <span className="live">MyFans</span>
          </div>

          <div className="mainChoice">
            <Link href="/ranking" className="mainChoiceCard">
              <small>RANKING</small>
              <strong>作品を探す</strong>
              <span>ランキング・新着・価格から探す →</span>
            </Link>
            <Link href="/creators" className="mainChoiceCard">
              <small>CREATORS</small>
              <strong>クリエイターを探す</strong>
              <span>人気・新人から見つける →</span>
            </Link>
          </div>
        </div>
      </section>

      <Shelf eyebrow="H-IT RANKING" title="総合ランキング" href="/ranking">
        <p className="shelfNote">
          新着度・販売元情報・サイト内の反応から算出する独自スコア順です。
        </p>
        {ranking.length > 0 ? (
          <div className="rankingList">
            {ranking.slice(0, 5).map((work, index) => (
              <TrackedLink
                key={work.id}
                workId={work.id}
                source="detail"
                href={`/work/${work.slug}`}
                className="rankingRow"
              >
                <div className="rankingIndex">{index + 1}</div>
                <div className={`discoveryThumb ${work.imageUrl ? "hasImage" : ""}`}>
                  <SensitiveThumb
                    src={work.imageUrl}
                    alt={work.title}
                    sizes="78px"
                    className="discoveryWorkImage"
                  />
                </div>
                <div className="rankingCopy">
                  <h3>{work.title}</h3>
                  <p>{work.creator}</p>
                  <div className="rankingMeta">
                    <span>{work.platform}</span>
                    <span>SCORE {work.score}</span>
                    <span>{work.price}</span>
                  </div>
                </div>
              </TrackedLink>
            ))}
          </div>
        ) : (
          <div className="futureShelf">ランキング対象の作品を準備中です。</div>
        )}
      </Shelf>

      <Shelf
        eyebrow="INDIE RANKING"
        title="個人撮影ランキング"
        href="/ranking"
      >
        <p className="shelfNote">Pcolle・FC2・MyFansなどの個人発信作品を横断表示します。</p>
        {indieRanking.length > 0 ? (
          <div className="horizontalShelf">
            {indieRanking.map((work, index) => (
              <CompactWorkCard
                key={work.id}
                work={work}
                rank={index + 1}
                badge={work.sampleUrl ? "サンプルあり" : work.platform}
              />
            ))}
          </div>
        ) : (
          <div className="futureShelf">個人撮影作品を準備中です。</div>
        )}
      </Shelf>

      <FeaturedGenreRanking limit={8} />

      <Shelf eyebrow="PCOLLE" title="Pcolle 人気ランキング" href="/ranking">
        <p className="shelfNote">
          Pcolle公式の人気作品パーツです。横にスワイプして確認できます。
        </p>
        <PcolleRanking
          type="ranking2week"
          count={5}
          height={150}
          direction="horizontal"
        />
      </Shelf>

      <Shelf eyebrow="FREE SAMPLE" title="無料サンプルランキング" href="/free">
        <FreeSampleRanking limit={8} />
      </Shelf>

      {myfansWorks.length > 0 ? (
        <Shelf eyebrow="MYFANS" title="MyFansの作品" href="/creators">
          <p className="shelfNote">
            管理画面から登録したMyFans作品です。サムネイルはクリエイター許可済みのものだけを掲載します。
          </p>
          <div className="horizontalShelf">
            {myfansWorks.map((work) => (
              <CompactWorkCard key={work.id} work={work} badge="MyFans" />
            ))}
          </div>
        </Shelf>
      ) : null}

      <Shelf eyebrow="NEW RELEASES" title="新着作品" href="/new">
        <div className="horizontalShelf">
          {latest.map((work) => (
            <CompactWorkCard key={work.id} work={work} badge="NEW" />
          ))}
        </div>
      </Shelf>

      <Shelf eyebrow="CREATORS" title="クリエイター" href="/creators">
        <div className="creatorShelf">
          {creatorPreview.length ? (
            creatorPreview.map((creator, index) => (
              <Link
                href={`/creators/${creator.slug}`}
                className="creatorMiniCard"
                key={creator.id}
              >
                <div className="creatorAvatar">
                  <span>{creator.name.slice(0, 1).toUpperCase()}</span>
                  <b>#{index + 1}</b>
                </div>
                <strong>{creator.name}</strong>
                <span className="creatorCta">プロフィールを見る →</span>
              </Link>
            ))
          ) : (
            <div className="comingPanel">クリエイター情報を準備中です。</div>
          )}
        </div>
      </Shelf>

      <section className="commercialSection">
        <div className="wrap">
          <div className="discoveryShelfHead">
            <div>
              <p className="kicker">FANZA DOUJIN</p>
              <h2>同人・商業作品</h2>
            </div>
            <Link href="/new">もっと見る →</Link>
          </div>
          <p className="shelfNote">
            FANZA同人の自動同期作品も、同じランキング指標で比較できます。
          </p>
          <div className="horizontalShelf">
            {ranking.slice(0, 6).map((work) => (
              <CompactWorkCard
                key={`pro-${work.id}`}
                work={work}
                badge={work.platform}
              />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
