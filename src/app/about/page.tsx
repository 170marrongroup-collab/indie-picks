import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "運営者情報 / お問い合わせ",
  description: "H-IT（H-ITEM TREND）の運営者情報とお問い合わせ窓口です。",
};

export default function AboutPage() {
  return (
    <main className="wrap legalPage">
      <p className="kicker">ABOUT</p>
      <h1>運営者情報 / お問い合わせ</h1>
      <p className="lead">
        掲載内容の修正依頼、権利関係、広告掲載に関する連絡は、下記メールで受け付けます。
      </p>

      <section>
        <h2>サイト名</h2>
        <p>H-IT（H-ITEM TREND / えっちいっと）</p>
      </section>

      <section>
        <h2>運営者</h2>
        <p>H-ITEM TREND 運営事務局</p>
      </section>

      <section>
        <h2>お問い合わせ</h2>
        <p>
          メール:{" "}
          <a href="mailto:170.marrongroup@gmail.com">
            170.marrongroup@gmail.com
          </a>
        </p>
      </section>

      <section>
        <h2>広告・アフィリエイト</h2>
        <p>
          当サイトはMyFans、Pcolle、FANZA等のアフィリエイトプログラムに参加しています。詳細は
          <Link href="/terms">利用規約</Link>
          をご覧ください。
        </p>
      </section>
    </main>
  );
}
