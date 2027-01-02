import { discountPercent } from "@/lib/cta";
import type { Work } from "@/lib/mock";

export function workBlurb(work: Work) {
  if (work.reviewComment?.trim()) return work.reviewComment.trim();

  const parts: string[] = [];
  if (work.rating) {
    parts.push(
      work.reviewCount
        ? `レビュー${Number(work.rating).toFixed(1)}（${work.reviewCount}件）`
        : `レビュー${Number(work.rating).toFixed(1)}`
    );
  }
  const genre = work.genres?.[0]?.name;
  if (work.sourceRank && work.sourceRankType === "rank") {
    parts.push(`${genre ? `${genre}` : work.platform}ランキング${work.sourceRank}位`);
  } else if (genre) {
    parts.push(genre);
  }
  const discount = work.discountPercent ?? discountPercent(work.priceYen, work.listPrice);
  if (discount) parts.push(`今なら${discount}%OFF`);
  else if (work.campaignTitle) parts.push(work.campaignTitle);

  if (!parts.length) {
    return `${work.creator}の${work.platform}作品。価格と販売状況は販売ページで確認できます。`;
  }
  return `${parts.join("、")}。`;
}
