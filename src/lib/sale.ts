import { discountPercent } from "@/lib/cta";
import type { Work } from "@/lib/mock";

export function saleCountdown(saleEndsAt?: string | null, now = Date.now()) {
  if (!saleEndsAt) return null;
  const end = new Date(saleEndsAt).getTime();
  if (!Number.isFinite(end) || end <= now) return null;
  const hours = Math.ceil((end - now) / 36e5);
  if (hours <= 24) return `あと${Math.max(1, hours)}時間`;
  const days = Math.ceil(hours / 24);
  return `あと${days}日`;
}

export function isOnSale(work: Pick<Work, "priceYen" | "listPrice" | "discountPercent" | "campaignTitle" | "saleEndsAt">) {
  if ((work.discountPercent ?? 0) > 0) return true;
  if (discountPercent(work.priceYen, work.listPrice)) return true;
  if (work.campaignTitle) return true;
  if (work.saleEndsAt && new Date(work.saleEndsAt).getTime() > Date.now()) return true;
  return false;
}

export function isLowestPrice(work: Pick<Work, "priceYen" | "lowestPrice">) {
  return Boolean(
    work.priceYen &&
      work.lowestPrice &&
      work.priceYen <= work.lowestPrice
  );
}

export function droppedToday(work: Pick<Work, "priceDroppedAt">, now = new Date()) {
  if (!work.priceDroppedAt) return false;
  const dropped = new Date(work.priceDroppedAt);
  return (
    dropped.getFullYear() === now.getFullYear() &&
    dropped.getMonth() === now.getMonth() &&
    dropped.getDate() === now.getDate()
  );
}

export function reviewLabel(work: Pick<Work, "rating" | "reviewCount">) {
  if (!work.rating) return null;
  const stars = `★${Number(work.rating).toFixed(1)}`;
  return work.reviewCount ? `${stars}（${work.reviewCount}）` : stars;
}
