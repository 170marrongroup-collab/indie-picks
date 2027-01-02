import Link from "next/link";
import { TrackedLink } from "@/components/TrackedLink";
import { FreeSampleRanking } from "@/components/FreeSampleRanking";
import { PcolleRanking } from "@/components/PcolleRanking";
import { SensitiveThumb } from "@/components/SensitiveThumb";
import { SampleHover } from "@/components/SampleHover";
import { CreatorCard } from "@/components/CreatorCard";
import {
  getLatestWorks,
  getMyFansCreators,
  getSaleWorks,
  getTopWorks,
  type Work,
} from "@/lib/supabase";
import { SaleBadges } from "@/components/SaleBadges";
import { formatDuration } from "@/lib/sample";
import { RecentlyViewed } from "@/components/RecentlyViewed";

function VideoCard({
  work,
  rank,
}: {
  work: Work;
  rank?: number;
}) {
  const duration = formatDuration(work.durationMinutes);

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
        {work.sampleUrl ? <span className="contentPill">SAMPLE</span> : null}
        <span className="sourcePill">{work.platform}</span>
        {duration ? <span className="durationPill">{duration}</span> : null}
        {work.sampleUrl ? <SampleHover src={work.sampleUrl} title={work.title} /> : null}
      </div>
      <div className="discoveryWorkBody">
        <h3>{work.title}</h3>
        <p>{work.creator}</p>
        <div className="discoveryMeta">
          <span>{work.price}</span>
          <b>{work.discountPercent ? `${work.discountPercent}%OFF` : work.publishedAt ? work.publishedAt.slice(0, 10) : work.platform}</b>
        </div>
        <SaleBadges work={work} />
      </div>
    </TrackedLink>
  );
}

export default async function Home() {
  const [ranking, latest, myfans, sale] = await Promise.all([
    getTopWorks(12),
    getLatestWorks(12),
    getMyFansCreators(8),
    getSaleWorks({ mode: "sale", sort: "discount", limit: 8 }),
  ]);

  return (
    <main className="discoveryHome">
      <section className="compactHero">
        <div className="wrap">
          <p className="kicker">H-ITEM TREND</p>
          <h1>無料サンプルから、次に見る作品を決める</h1>
          <p className="lead">
            FANZA公式サンプル、Pcolle公式パーツ、許可済みのMyFansクリエイターを横断して探せます。
          </p>
          <div className="heroActions">
            <Link href="/free" className="primary">無料サンプルを見る</Link>
            <Link href="/ranking" className="secondary">人気ランキング</Link>
          </div>
        </div>
      </section>

      {sale.length ? (
        <section className="discoveryShelf wrap">
          <div className="discoveryShelfHead">
            <div>
              <p className="kicker">SALE</p>
              <h2>今買うならセール</h2>
            </div>
            <Link href="/sale">セール一覧 →</Link>
          </div>
          <p className="shelfNote">割引率、終了までの時間、過去最安値を見て選べます。</p>
          <div className="videoGrid">
            {sale.map((work) => (
              <VideoCard key={work.id} work={work} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="discoveryShelf wrap">
        <div className="discoveryShelfHead">
          <div>
            <p className="kicker">POPULAR</p>
            <h2>人気ランキング</h2>
          </div>
          <Link href="/ranking">もっと見る →</Link>
        </div>
        <div className="videoGrid">
          {ranking.map((work, index) => (
            <VideoCard key={work.id} work={work} rank={index + 1} />
          ))}
        </div>
      </section>

      <section className="discoveryShelf wrap">
        <div className="discoveryShelfHead">
          <div>
            <p className="kicker">FREE SAMPLE</p>
            <h2>無料サンプル動画</h2>
          </div>
          <Link href="/free">もっと見る →</Link>
        </div>
        <p className="shelfNote">公式に許可されたサンプルだけを表示します。カードをタップするとプレビューできます。</p>
        <FreeSampleRanking limit={8} />
      </section>

      <section className="discoveryShelf wrap">
        <div className="discoveryShelfHead">
          <div>
            <p className="kicker">NEW</p>
            <h2>新着動画</h2>
          </div>
          <Link href="/new">もっと見る →</Link>
        </div>
        <div className="videoGrid">
          {latest.map((work) => (
            <VideoCard key={work.id} work={work} />
          ))}
        </div>
      </section>

      {myfans.length ? (
        <section className="discoveryShelf wrap">
          <div className="discoveryShelfHead">
            <div>
              <p className="kicker">MYFANS</p>
              <h2>注目クリエイター</h2>
            </div>
            <Link href="/creators">もっと見る →</Link>
          </div>
          <p className="shelfNote">【PR】MyFansへのリンクはアフィリエイト広告です。画像は掲載許可がある場合のみ表示します。</p>
          <div className="creatorVideoGrid">
            {myfans.map((creator, index) => (
              <CreatorCard key={creator.id} creator={creator} rank={index + 1} />
            ))}
          </div>
        </section>
      ) : null}

      <RecentlyViewed />

      <section className="discoveryShelf wrap">
        <div className="discoveryShelfHead">
          <div>
            <p className="kicker">PCOLLE</p>
            <h2>Pcolle 公式パーツ</h2>
          </div>
        </div>
        <p className="shelfNote">
          Pcolle公式パーツは人気・新着・カテゴリ表示に対応しています。無料動画専用タイプはないため、公式の新着と人気を掲載します。
        </p>
        <PcolleRanking type="new" count={5} height={150} direction="horizontal" />
      </section>
    </main>
  );
}
