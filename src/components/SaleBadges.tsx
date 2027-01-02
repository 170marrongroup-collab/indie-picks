import { discountPercent } from "@/lib/cta";
import {
  droppedToday,
  isLowestPrice,
  reviewLabel,
  saleCountdown,
} from "@/lib/sale";
import type { Work } from "@/lib/mock";

export function SaleBadges({
  work,
  compact = false,
}: {
  work: Work;
  compact?: boolean;
}) {
  const discount = work.discountPercent ?? discountPercent(work.priceYen, work.listPrice);
  const countdown = saleCountdown(work.saleEndsAt);
  const reviews = reviewLabel(work);

  return (
    <div className="badgeRow">
      {!compact && discount ? <span className="badge accent">{discount}%OFF</span> : null}
      {countdown ? <span className="badge">{countdown}</span> : null}
      {isLowestPrice(work) ? <span className="badge">過去最安値</span> : null}
      {!compact && droppedToday(work) ? <span className="badge">今日値下げ</span> : null}
      {reviews ? <span className="badge">{reviews}</span> : null}
    </div>
  );
}
