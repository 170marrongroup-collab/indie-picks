import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TrackedLink } from "@/components/TrackedLink";
import { SensitiveThumb } from "@/components/SensitiveThumb";
import { PrNotice } from "@/components/PrNotice";
import { SamplePlayer } from "@/components/SamplePlayer";
import { WorkCard } from "@/components/WorkCard";
import { WorkViewTracker } from "@/components/WorkViewTracker";
import { FavoriteButton } from "@/components/FavoriteButton";
import { RecordRecent } from "@/components/RecentlyViewed";
import { storeCtaLabel } from "@/lib/cta";
import { workBlurb } from "@/lib/blurb";
import { SaleBadges } from "@/components/SaleBadges";
import { saleCountdown } from "@/lib/sale";
import { formatDuration } from "@/lib/sample";
import { absoluteUrl, getSiteUrl } from "@/lib/site";
import {
  getRelatedWorks,
  getWorkBySlug,
  getWorksByCreatorName,
} from "@/lib/supabase";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const work = await getWorkBySlug(slug);
  if (!work) return { title: "作品が見つかりません" };

  const title = `${work.title} | ${work.creator} | ${work.price}`;
  const description =
    work.reviewComment ||
    workBlurb(work) ||
    `${work.creator}の作品。${work.platform}で${work.price}。公式サンプルと販売ページを確認できます。`;
  const url = absoluteUrl(`/work/${work.slug}`);
  const image = work.imageUrl || `${getSiteUrl()}/opengraph-image.png`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      images: [{ url: image }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

function Cta({
  work,
}: {
  work: NonNullable<Awaited<ReturnType<typeof getWorkBySlug>>>;
}) {
  if (!work.affiliateUrl) {
    return (
      <button className="primary disabled" disabled>
        販売ページ準備中
      </button>
    );
  }

  return (
    <div className="ctaBlock">
      <TrackedLink
        workId={work.id}
        source="affiliate"
        href={work.affiliateUrl}
        className="primary"
        external
      >
        {storeCtaLabel(work)}
      </TrackedLink>
      <PrNotice compact />
    </div>
  );
}

export default async function WorkPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const work = await getWorkBySlug(slug);
  if (!work) notFound();

  const [sameCreator, related] = await Promise.all([
    getWorksByCreatorName(work.creator, 6),
    getRelatedWorks(work, 6),
  ]);
  const shareUrl = `${absoluteUrl(`/work/${work.slug}`)}?utm_source=x&utm_medium=share&utm_campaign=work`;
  const shareHref = `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(work.title)}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: work.title,
    description: work.note || work.title,
    image: work.imageUrl || undefined,
    brand: work.creator,
    offers: {
      "@type": "Offer",
      priceCurrency: "JPY",
      price: work.priceYen ?? undefined,
      url: work.affiliateUrl || absoluteUrl(`/work/${work.slug}`),
      availability: "https://schema.org/InStock",
    },
  };

  return (
    <main className="wrap page workDetailPage">
      <WorkViewTracker workId={work.id} />
      <RecordRecent slug={work.slug} title={work.title} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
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
            {work.sampleUrl ? <span className="badge">サンプルあり</span> : null}
            {formatDuration(work.durationMinutes) ? (
              <span className="badge">{formatDuration(work.durationMinutes)}</span>
            ) : null}
          </div>
          <SaleBadges work={work} />

          <p className="eyebrow">
            {work.creatorSlug ? (
              <Link href={`/creators/${work.creatorSlug}`}>{work.creator}</Link>
            ) : (
              work.creator
            )}
          </p>

          <h1>{work.title}</h1>
          <p className="lead">{workBlurb(work)}</p>

          <div className="scoreBox">
            <div>
              <small>価格（税込）</small>
              <strong style={{ fontSize: 18 }}>{work.price}</strong>
              {work.listPrice && work.priceYen && work.listPrice > work.priceYen ? (
                <small>定価 ¥{work.listPrice.toLocaleString("ja-JP")}</small>
              ) : null}
            </div>
            {work.publishedAt ? (
              <div>
                <small>配信日</small>
                <strong style={{ fontSize: 16 }}>{work.publishedAt.slice(0, 10)}</strong>
              </div>
            ) : null}
            {work.rating ? (
              <div>
                <small>評価</small>
                <strong style={{ fontSize: 16 }}>
                  {work.rating}
                  {work.reviewCount ? ` / ${work.reviewCount}件` : ""}
                </strong>
              </div>
            ) : null}
          </div>

          {work.genres?.length ? (
            <div className="badgeRow">
              {work.genres.map((genre) => (
                <Link key={genre.slug} href={`/genres/${genre.slug}`} className="badge">
                  {genre.name}
                </Link>
              ))}
            </div>
          ) : null}

          <Cta work={work} />
          <p className="notice">
            最終確認日: {work.priceFetchedAt || work.updatedAt
              ? (work.priceFetchedAt || work.updatedAt || "").slice(0, 10)
              : "販売ページで確認"}
            {work.campaignTitle ? ` / ${work.campaignTitle}` : ""}
            {work.saleEndsAt ? ` / セール終了 ${work.saleEndsAt.slice(0, 10)}` : ""}
            {saleCountdown(work.saleEndsAt) ? `（${saleCountdown(work.saleEndsAt)}）` : ""}
            。価格は税込です。最新の価格・販売状況は販売ページでご確認ください。
          </p>
          <div className="heroActions">
            <a className="secondary" href={shareHref} target="_blank" rel="noopener noreferrer">
              Xでシェア
            </a>
            <FavoriteButton slug={work.slug} />
          </div>
        </div>
      </div>

      {work.sampleUrl ? (
        <section style={{ marginTop: 36 }}>
          <p className="kicker">FREE PREVIEW</p>
          <h2 style={{ fontSize: 24, margin: "7px 0 8px" }}>公式サンプル</h2>
          <SamplePlayer src={work.sampleUrl} title={work.title} />
          <div style={{ marginTop: 16 }}>
            <Cta work={work} />
          </div>
        </section>
      ) : null}

      {sameCreator.filter((item) => item.id !== work.id).length ? (
        <section className="discoveryShelf">
          <h2>同じクリエイターの作品</h2>
          <div className="grid">
            {sameCreator
              .filter((item) => item.id !== work.id)
              .slice(0, 4)
              .map((item) => (
                <WorkCard key={item.id} work={item} />
              ))}
          </div>
        </section>
      ) : null}

      {related.length ? (
        <section className="discoveryShelf">
          <h2>関連作品</h2>
          <div className="grid">
            {related.slice(0, 4).map((item) => (
              <WorkCard key={item.id} work={item} />
            ))}
          </div>
        </section>
      ) : null}

      <div className="mobileStickyCta">
        <Cta work={work} />
      </div>
    </main>
  );
}
