import Link from "next/link";
import { notFound } from "next/navigation";
import { WorkCard } from "@/components/WorkCard";
import { TrackedLink } from "@/components/TrackedLink";
import { getCreatorBySlug, getWorksByCreatorId, getWorksByCreatorName } from "@/lib/supabase";

export default async function CreatorDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const creator = await getCreatorBySlug(slug);

  if (!creator) notFound();

  const linked = await getWorksByCreatorId(creator.id, 24);
  const works = linked.length ? linked : await getWorksByCreatorName(creator.name, 24);
  const platforms = [...new Set(works.map((work) => work.platform))];

  return (
    <main className="creatorDetailPage">
      <section className="creatorDetailHero">
        <div className="wrap creatorDetailHeroInner">
          <div className="creatorDetailAvatar">
            <span>{creator.name.slice(0, 1).toUpperCase()}</span>
          </div>

          <div className="creatorDetailInfo">
            <div className="creatorDetailBadges">
              <span>CREATOR</span>
              {platforms.map((platform) => (
                <span key={platform} className="pending">
                  {platform}
                </span>
              ))}
            </div>

            <h1>{creator.name}</h1>
            <p className="creatorDetailBio">
              {creator.description ?? ""}
            </p>

            <div className="creatorDetailActions">
              {creator.affiliateUrl ? (
                <TrackedLink
                  creatorId={creator.id}
                  workId={works[0]?.id}
                  source="affiliate"
                  href={creator.affiliateUrl}
                  className="primary"
                  external
                >
                  【PR】{creator.platformSlug === "myfans" ? "MyFans" : "販売元"}で続きを見る（外部サイト）
                </TrackedLink>
              ) : null}
              <Link href="/creators" className="secondary">
                クリエイター一覧へ
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="creatorDetailSection wrap">
        <div className="discoveryShelfHead">
          <div>
            <p className="kicker">WORKS</p>
            <h2>このクリエイターの作品</h2>
          </div>
        </div>

        {works.length ? (
          <div className="grid">
            {works.map((work) => (
              <WorkCard key={work.id} work={work} />
            ))}
          </div>
        ) : (
          <div className="creatorDetailPlaceholder">
            <strong>作品を準備中です</strong>
            <p>作品が登録され次第、ここに表示します。</p>
          </div>
        )}
      </section>
    </main>
  );
}
