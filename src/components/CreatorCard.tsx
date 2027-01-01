import Link from "next/link";
import { SensitiveThumb } from "@/components/SensitiveThumb";
import type { Creator } from "@/lib/supabase";

export function CreatorCard({
  creator,
  rank,
}: {
  creator: Creator;
  rank?: number;
}) {
  const showImage = Boolean(creator.imagePermission && creator.imageUrl);

  return (
    <article className="creatorVideoCard">
      <Link href={`/creators/${creator.slug}`} className="creatorVideoMedia">
        {showImage ? (
          <SensitiveThumb
            src={creator.imageUrl ?? null}
            alt={creator.name}
            sizes="(max-width: 700px) 46vw, 220px"
            className="discoveryWorkImage"
          />
        ) : (
          <div className="creatorGradient">
            <strong>{creator.name.slice(0, 1)}</strong>
            <span>{creator.name}</span>
          </div>
        )}
        {rank ? <b className="rankPill">#{rank}</b> : null}
        {creator.platformSlug === "myfans" ? (
          <span className="sourcePill">MyFans</span>
        ) : null}
      </Link>
      <div className="creatorVideoBody">
        <h3>{creator.name}</h3>
        <p>{creator.description ?? "紹介文は準備中です。"}</p>
        <div className="creatorVideoActions">
          <Link href={`/creators/${creator.slug}`}>プロフィール</Link>
          {creator.affiliateUrl ? (
            <a
              href={creator.affiliateUrl}
              target="_blank"
              rel="sponsored nofollow noopener noreferrer"
            >
              【PR】ページを見る
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}
