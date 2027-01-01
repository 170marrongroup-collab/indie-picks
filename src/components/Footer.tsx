import Link from "next/link";

export function Footer() {
  return (
    <footer className="siteFooter">
      <div className="wrap">
        <p className="footerNotice">
          【PR】当サイトはアフィリエイト広告を利用しています。MyFans・Pcolle・FANZAなどの販売ページへ移動すると、運営者が紹介報酬を受け取る場合があります。
        </p>
        <p>
          18歳未満の方は閲覧できません。掲載作品の権利は各販売元・クリエイターに帰属します。
        </p>
        <nav className="footerNav" aria-label="フッター">
          <Link href="/terms">利用規約</Link>
          <Link href="/privacy">プライバシーポリシー</Link>
          <Link href="/about">運営者情報 / お問い合わせ</Link>
        </nav>
        <p className="footerCopy">© 2026 H-IT / H-ITEM TREND</p>
      </div>
    </footer>
  );
}
