import type { Metadata } from "next";
import Link from "next/link";
import { getGenresWithCounts } from "@/lib/genre-ranking";

export const metadata: Metadata = {
  title: "ジャンル別ランキング",
  description: "同人・個人撮影などのジャンルから作品を探せます。",
};

export default async function GenresPage() {
  const genres = await getGenresWithCounts();

  return (
    <main className="wrap page">
      <p className="kicker">GENRE RANKING</p>
      <h1>ジャンル別ランキング</h1>
      <p className="lead">見たいジャンルから、作品を探せます。</p>

      {genres.length ? (
        <div className="genre-grid">
          {genres.map((genre) => (
            <Link key={genre.id} href={`/genres/${genre.slug}`} className="genre-card">
              <small className="genre-card-label">ジャンル</small>
              <strong className="genre-card-name">{genre.name}</strong>
              <span className="genre-card-count">{genre.workCount}作品 →</span>
            </Link>
          ))}
        </div>
      ) : (
        <p className="lead">ジャンルを準備中です。</p>
      )}
    </main>
  );
}
