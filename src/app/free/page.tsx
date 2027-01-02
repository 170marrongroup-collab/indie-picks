import type { Metadata } from "next";
import { TrackedLink } from "@/components/TrackedLink";
import { SensitiveThumb } from "@/components/SensitiveThumb";
import { SamplePlayer } from "@/components/SamplePlayer";
import { PcolleRanking } from "@/components/PcolleRanking";
import { getFreeSampleWorks } from "@/lib/free-samples";
import { formatDuration } from "@/lib/sample";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "無料サンプル動画",
  description: "FANZA公式サンプルなど、許可された無料サンプル動画をまとめて探せます。",
  alternates: { canonical: absoluteUrl("/free") },
};

export default async function FreeSamplePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? 1) || 1);
  const limit = 12;
  const works = await getFreeSampleWorks(limit, (page - 1) * limit);

  return (
    <main className="wrap page">
      <p className="kicker">FREE SAMPLE VIDEOS</p>
      <h1>無料サンプル動画</h1>
      <p className="lead">
        FANZA / DMM の公式サンプルプレイヤーと、Pcolle公式パーツだけを使います。動画ファイルの保存や無断転載はしません。
      </p>

      {works.length ? (
        <div className="samplePageGrid">
          {works.map((work, index) => (
            <article key={work.id} className="samplePageCard">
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
                    sizes="(max-width: 700px) 100vw, 320px"
                    className="discoveryWorkImage"
                  />
                  <span className="rankPill">#{(page - 1) * limit + index + 1}</span>
                  <span className="contentPill">SAMPLE</span>
                  <span className="sourcePill">{work.platform}</span>
                </div>
                <div className="discoveryWorkBody">
                  <h3>{work.title}</h3>
                  <p>{work.creator}</p>
                  <div className="discoveryMeta">
                    <span>{formatDuration(work.durationMinutes) ?? "公式サンプル"}</span>
                    <b>{work.platform}</b>
                  </div>
                </div>
              </TrackedLink>
              <SamplePlayer src={work.sampleUrl} title={work.title} />
            </article>
          ))}
        </div>
      ) : (
        <div className="futureShelf">
          <strong>無料サンプル作品を準備中</strong>
        </div>
      )}

      {works.length >= limit ? (
        <p style={{ marginTop: 18 }}>
          <a href={`/free?page=${page + 1}`}>もっと見る</a>
        </p>
      ) : null}

      <section className="discoveryShelf">
        <div className="discoveryShelfHead">
          <div>
            <p className="kicker">PCOLLE OFFICIAL</p>
            <h2>Pcolle 新着・人気</h2>
          </div>
        </div>
        <p className="shelfNote">
          Pcolle公式ブログパーツは ranking / new / カテゴリ指定に対応しています。無料動画専用の parts type は公開仕様にないため、公式の新着パーツを使います。
        </p>
        <PcolleRanking type="rankingRealtime" count={5} height={150} direction="horizontal" />
      </section>
    </main>
  );
}
