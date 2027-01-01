import type { Metadata } from "next";
import { WorkCard } from "@/components/WorkCard";
import { SearchFilters } from "@/components/SearchFilters";
import { getCatalogWorks } from "@/lib/supabase";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "新着作品",
  description: "H-ITに登録された最新の個人・同人作品を新しい順に紹介します。",
  alternates: { canonical: absoluteUrl("/new") },
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const store = typeof params.store === "string" ? params.store : "";
  const price = typeof params.price === "string" ? Number(params.price) : undefined;
  const sample = params.sample === "1";
  const sort = params.sort === "price" || params.sort === "score" ? params.sort : "new";
  const page = Math.max(1, Number(params.page ?? 1) || 1);
  const limit = 24;
  const works = await getCatalogWorks({
    q,
    platform: store || undefined,
    maxPrice: Number.isFinite(price) ? price : undefined,
    sampleOnly: sample,
    sort,
    offset: (page - 1) * limit,
    limit,
  });

  const nextQuery = new URLSearchParams();
  if (q) nextQuery.set("q", q);
  if (store) nextQuery.set("store", store);
  if (typeof params.price === "string") nextQuery.set("price", params.price);
  if (sample) nextQuery.set("sample", "1");
  if (sort !== "new") nextQuery.set("sort", sort);
  nextQuery.set("page", String(page + 1));

  return (
    <main className="wrap page">
      <p className="kicker">NEW RELEASES</p>
      <h1>新着作品</h1>
      <p className="lead">登録された最新作品を、公開日の新しい順で表示しています。</p>
      <SearchFilters
        action="/new"
        defaults={{
          q,
          store,
          price: typeof params.price === "string" ? params.price : "",
          sample: sample ? "1" : "",
          sort,
        }}
      />

      {works.length > 0 ? (
        <div className="grid">
          {works.map((work) => (
            <WorkCard key={work.id} work={work} />
          ))}
        </div>
      ) : (
        <p className="lead">新着作品を準備中です。</p>
      )}
      {works.length >= limit ? (
        <p style={{ marginTop: 18 }}>
          <a href={`/new?${nextQuery.toString()}`}>もっと見る</a>
        </p>
      ) : null}
    </main>
  );
}
