import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "編集方針・掲載基準",
  description: "H-ITの編集方針と掲載基準です。",
};

export default function EditorialPolicyPage() {
  return (
    <main className="wrap legalPage">
      <p className="kicker">EDITORIAL POLICY</p>
      <h1>編集方針・掲載基準</h1>
      <p className="lead">制定日: 2026年8月30日</p>
      <section>
        <h2>掲載する作品</h2>
        <p>
          当サイトは、各販売元で正規に販売・配信されている個人・同人作品と、許可を得たクリエイター情報を紹介します。公式サンプルや公式パーツ以外の動画・画像は掲載しません。
        </p>
      </section>
      <section>
        <h2>掲載しないもの</h2>
        <p>
          権利侵害、非同意、未成年を想起させる内容、販売元の規約に反する内容は掲載しません。通報があった場合は確認し、必要に応じて非公開にします。
        </p>
      </section>
      <section>
        <h2>広告との関係</h2>
        <p>
          掲載順位や紹介文は、販売元からの広告出稿によって対価を受け取って変更するものではありません。アフィリエイトリンクであることは【PR】として明示します。
        </p>
      </section>
    </main>
  );
}
