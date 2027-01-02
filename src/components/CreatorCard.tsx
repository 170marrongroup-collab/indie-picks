import Link from "next/link";
import { SensitiveThumb } from "@/components/SensitiveThumb";
import { TrackedLink } from "@/components/TrackedLink";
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
        {creator.description ? <p>{creator.description}</p> : null}
        <div className="creatorVideoActions">
          <Link href={`/creators/${creator.slug}`}>プロフィール</Link>
          {creator.affiliateUrl ? (
            <TrackedLink
              creatorId={creator.id}
              source="affiliate"
              href={creator.affiliateUrl}
              external
            >
              【PR】ページを見る
            </TrackedLink>
          ) : null}
        </div>
      </div>
    </article>
  );
}
