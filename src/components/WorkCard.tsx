import Link from "next/link";
import { SensitiveThumb } from "@/components/SensitiveThumb";
import { discountPercent } from "@/lib/cta";
import type { Work } from "@/lib/supabase";

export function WorkCard({ work, rank }: { work: Work; rank?: number }) {
  const discount = discountPercent(work.priceYen, work.listPrice);
  const checked = work.priceFetchedAt || work.updatedAt;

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
        {work.sampleUrl ? <span className="contentPill">SAMPLE</span> : null}
      </div>

      <div className="cardBody">
        <p className="eyebrow">{work.creator}</p>
        <h3>{work.title}</h3>
        {work.note ? <p>{work.note}</p> : null}
        <div className="meta">
          <strong>{work.price}</strong>
          <span>
            {discount ? `${discount}%OFF` : work.publishedAt ? work.publishedAt.slice(0, 10) : "詳細を見る"}
          </span>
        </div>
        {work.rating ? <p className="cardHint">評価 {work.rating}</p> : null}
        {checked ? (
          <p className="cardHint">最終確認 {checked.slice(0, 10)}</p>
        ) : null}
      </div>
    </Link>
  );
}
