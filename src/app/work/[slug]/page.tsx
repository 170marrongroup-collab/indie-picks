import { notFound } from "next/navigation";
import { TrackedLink } from "@/components/TrackedLink";
import { SensitiveThumb } from "@/components/SensitiveThumb";
import { PrNotice } from "@/components/PrNotice";
import { SamplePlayer } from "@/components/SamplePlayer";
import { formatDuration } from "@/lib/sample";
import { getWorkBySlug } from "@/lib/supabase";

export default async function WorkPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const work = await getWorkBySlug(slug);

  if (!work) notFound();

  return (
    <main className="wrap page">
      <p className="kicker">WORK DETAIL</p>

      <div className="detail">
        <div className={`detailVisual ${work.imageUrl ? "hasImage" : ""}`}>
          <SensitiveThumb
            src={work.imageUrl}
            alt={work.title}
            sizes="(max-width: 800px) 100vw, 45vw"
            className="detailImage"
            priority
          />
        </div>

        <div>
          <div className="badgeRow">
            <span className="badge accent">{work.platform}</span>
            {work.isIndie ? <span className="badge">個人撮影</span> : null}
            {work.sampleUrl ? <span className="badge">サンプルあり</span> : null}
            {formatDuration(work.durationMinutes) ? (
              <span className="badge">{formatDuration(work.durationMinutes)}</span>
            ) : null}
          </div>

          <p className="eyebrow">
            {work.creator} / {work.tag}
          </p>

          <h1>{work.title}</h1>
          <p className="lead">{work.note}</p>

          <div className="scoreBox">
            <div>
              <small>H-IT SCORE</small>
              <strong>{work.score}</strong>
            </div>
            <div>
              <small>価格</small>
              <strong style={{ fontSize: 18 }}>{work.price}</strong>
            </div>
          </div>

          {work.affiliateUrl ? (
            <div className="stickyCta">
              <TrackedLink
                workId={work.id}
                source="affiliate"
                href={work.affiliateUrl}
                className="primary"
                external
              >
                販売ページで続きを見る
              </TrackedLink>
              <PrNotice compact />
            </div>
          ) : (
            <button className="primary disabled" disabled>
              販売ページ準備中
            </button>
          )}

          <p className="notice">
            ※ H-IT SCOREは新着度・販売元情報・サイト内人気などから算出する独自指標です。
          </p>
        </div>
      </div>

      {work.sampleUrl ? (
        <section style={{ marginTop: 36 }}>
          <p className="kicker">FREE PREVIEW</p>
          <h2 style={{ fontSize: 24, margin: "7px 0 8px" }}>公式サンプル</h2>
          <p className="shelfNote">販売元が提供する公式プレイヤーを表示しています。</p>
          <SamplePlayer src={work.sampleUrl} title={work.title} />
        </section>
      ) : null}
    </main>
  );
}
