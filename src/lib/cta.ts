import type { Work } from "@/lib/mock";

export function storeCtaLabel(work: Pick<Work, "platform" | "price" | "priceYen">) {
  const yen =
    work.priceYen != null
      ? `¥${work.priceYen.toLocaleString("ja-JP")}`
      : /¥[\d,]+/.test(work.price)
        ? work.price
        : null;
  return yen
    ? `${work.platform}で${yen}・続きを見る（外部サイト）`
    : `${work.platform}で続きを見る（外部サイト）`;
}

export function discountPercent(priceYen?: number | null, listPrice?: number | null) {
  if (!priceYen || !listPrice || listPrice <= priceYen) return null;
  return Math.round((1 - priceYen / listPrice) * 100);
}
