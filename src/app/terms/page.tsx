import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "利用規約",
  description: "H-IT（H-ITEM TREND）の利用規約です。",
};

export default function TermsPage() {
  return (
    <main className="wrap legalPage">
      <p className="kicker">TERMS</p>
      <h1>利用規約</h1>
      <p className="lead">
        本規約は、H-IT（H-ITEM TREND、以下「当サイト」）の利用条件を定めるものです。制定日: 2026年8月30日
      </p>

      <section>
        <h2>1. 対象年齢</h2>
        <p>
          当サイトは18歳以上の方のみを対象とします。18歳未満の方は閲覧・利用できません。
        </p>
      </section>

      <section>
        <h2>2. サイトの性質</h2>
        <p>
          当サイトは、個人・同人作品の発見を目的とした紹介メディアです。作品の販売・配信は各販売サイトが行い、当サイトはそれらの公式ページへ案内します。
        </p>
      </section>

      <section>
        <h2>3. アフィリエイト広告</h2>
        <p>
          当サイトは、MyFans、Pcolle、FANZA（DMMアフィリエイト）等のアフィリエイトプログラムを利用しています。リンク経由の成果に応じて運営者が報酬を受け取る場合があります。広告・PRであることはサイト上で明示します。
        </p>
      </section>

      <section>
        <h2>4. 掲載情報</h2>
        <p>
          価格、販売状況、サンプルの有無は販売元の情報に基づきます。最新情報は必ず販売ページでご確認ください。掲載内容は予告なく変更・削除されることがあります。
        </p>
      </section>

      <section>
        <h2>5. 禁止事項</h2>
        <p>
          法令または公序良俗に反する行為、当サイトや第三者の権利を侵害する行為、不正アクセス、過度な負荷をかける行為を禁止します。
        </p>
      </section>

      <section>
        <h2>6. 免責</h2>
        <p>
          当サイトの利用、または販売サイトでの取引によって生じた損害について、当サイトは責任を負いません。各サービスの利用規約は、それぞれの運営者の定めに従ってください。
        </p>
      </section>

      <section>
        <h2>7. 規約の変更</h2>
        <p>本規約は必要に応じて改定します。改定後の内容は本ページに掲載した時点で効力を生じます。</p>
      </section>

      <section>
        <h2>8. お問い合わせ</h2>
        <p>
          本規約に関するお問い合わせは、H-ITEM TREND 運営事務局（
          <a href="mailto:170.marrongroup@gmail.com">
            170.marrongroup@gmail.com
          </a>
          ）までご連絡ください。
        </p>
      </section>
    </main>
  );
}
