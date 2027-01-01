import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "H-IT SCORE 算出基準",
  description: "H-IT SCOREの算出方法を説明します。",
};

export default function ScorePolicyPage() {
  return (
    <main className="wrap legalPage">
      <p className="kicker">H-IT SCORE</p>
      <h1>H-IT SCORE 算出基準</h1>
      <p className="lead">制定日: 2026年8月30日</p>
      <section>
        <h2>何を見ているか</h2>
        <p>
          H-IT SCOREは、公開からの新しさ、販売元での掲載順位、公式サンプルの有無、レビュー評価、サイト内の詳細閲覧と販売ページ遷移を組み合わせた内部指標です。売上そのものではありません。
        </p>
      </section>
      <section>
        <h2>表示について</h2>
        <p>
          十分な反応データが揃うまでは、一覧上でスコア数値を強調しません。価格、配信日、サンプルの有無を優先して表示します。
        </p>
      </section>
      <section>
        <h2>更新</h2>
        <p>
          FANZA同期やクリック集計のあと、スコアと日間ランキングを再計算します。販売終了が確認できた作品は一覧から外します。
        </p>
      </section>
    </main>
  );
}
