import Link from "next/link";
import { SensitiveThumb } from "@/components/SensitiveThumb";
import { SaleBadges } from "@/components/SaleBadges";
import { discountPercent } from "@/lib/cta";
import type { Work } from "@/lib/supabase";

export function WorkCard({ work, rank }: { work: Work; rank?: number }) {
  const discount = work.discountPercent ?? discountPercent(work.priceYen, work.listPrice);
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
        {discount ? <span className="contentPill">{discount}%OFF</span> : work.sampleUrl ? <span className="contentPill">SAMPLE</span> : null}
      </div>

      <div className="cardBody">
        <p className="eyebrow">{work.creator}</p>
        <h3>{work.title}</h3>
        <SaleBadges work={work} compact />
        <div className="meta">
          <strong>{work.price}</strong>
          <span>
            {work.listPrice && work.priceYen && work.listPrice > work.priceYen
              ? `¥${work.listPrice.toLocaleString("ja-JP")}`
              : work.publishedAt
                ? work.publishedAt.slice(0, 10)
                : "詳細を見る"}
          </span>
        </div>
        {checked ? (
          <p className="cardHint">最終確認 {checked.slice(0, 10)}</p>
        ) : null}
      </div>
    </Link>
  );
}
