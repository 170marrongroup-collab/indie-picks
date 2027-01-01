import Link from "next/link";
import { notFound } from "next/navigation";
import { WorkCard } from "@/components/WorkCard";
import { getCreatorBySlug, getWorksByCreatorName } from "@/lib/supabase";

export default async function CreatorDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const creator = await getCreatorBySlug(slug);

  if (!creator) notFound();

  const works = await getWorksByCreatorName(creator.name, 24);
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
              {creator.description ?? "プロフィール情報を準備中です。"}
            </p>

            <div className="creatorDetailActions">
              {creator.affiliateUrl ? (
                <a
                  href={creator.affiliateUrl}
                  className="primary"
                  target="_blank"
                  rel="sponsored nofollow noopener noreferrer"
                >
                  【PR】クリエイターページを見る
                </a>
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
            <p>管理画面から作品を登録すると、ここに表示されます。</p>
          </div>
        )}
      </section>
    </main>
  );
}
