import Link from "next/link";
import { SensitiveThumb } from "@/components/SensitiveThumb";
import type { Work } from "@/lib/supabase";

export function WorkCard({ work, rank }: { work: Work; rank?: number }) {
  return (
    <Link href={`/work/${work.slug}`} className="card">
      <div className={`thumb ${work.imageUrl ? "hasImage" : ""}`}>
        <SensitiveThumb
          src={work.imageUrl}
          alt={work.title}
          sizes="(max-width: 800px) 50vw, 25vw"
          className="workImage"
        />
        <span className="rankPill">{rank ? `#${rank}` : work.tag}</span>
        <span className="sourcePill">{work.platform}</span>
        {work.imageUrl ? (
          <div className="scoreBadge">
            <b>{work.score}</b>
            <small>SCORE</small>
          </div>
        ) : null}
      </div>

      <div className="cardBody">
        <p className="eyebrow">{work.creator}</p>
        <h3>{work.title}</h3>
        <p>{work.note}</p>
        <div className="meta">
          <strong>{work.price}</strong>
          <span>詳細を見る →</span>
        </div>
      </div>
    </Link>
  );
}
