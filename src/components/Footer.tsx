import Link from "next/link";

export function Footer() {
  const year = new Date().getFullYear();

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
          <Link href="/sale">セール中</Link>
          <Link href="/sale/today">今日の値下げ</Link>
          <Link href="/sale/ending">終了間近</Link>
          <Link href="/terms">利用規約</Link>
          <Link href="/privacy">プライバシーポリシー</Link>
          <Link href="/about">運営者情報 / お問い合わせ</Link>
          <Link href="/editorial-policy">編集方針・掲載基準</Link>
          <Link href="/score-policy">スコア算出基準</Link>
          <Link href="/takedown">掲載停止の依頼</Link>
          <Link href="/report">権利侵害・非同意の通報</Link>
        </nav>
        <p className="footerCopy">© {year} H-IT / H-ITEM TREND</p>
      </div>
    </footer>
  );
}
