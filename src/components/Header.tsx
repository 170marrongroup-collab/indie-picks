import Link from "next/link";

const links = [
  { href: "/ranking", label: "ランキング" },
  { href: "/new", label: "新着" },
  { href: "/genres", label: "ジャンル" },
  { href: "/creators", label: "クリエイター" },
];

export function Header() {
  return (
    <>
      <div className="siteNoticeBar">
        <div className="wrap siteNoticeInner">
          <span>18歳以上向け</span>
          <span>【PR】広告・アフィリエイトを含みます</span>
        </div>
      </div>
      <header className="header">
        <div className="wrap headerInner">
          <Link className="brand" href="/" aria-label="H-IT H-ITEM TREND ホーム">
            <span className="brandMark">H-IT</span>
            <span className="brandText">
              <b>H-ITEM TREND</b>
              <small>えっちいっと</small>
            </span>
          </Link>
          <nav className="desktopNav">
            {links.map((link) => (
              <Link key={link.href} href={link.href}>
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <nav className="mobileNav" aria-label="メイン">
        <Link href="/">ホーム</Link>
        {links.map((link) => (
          <Link key={link.href} href={link.href}>
            {link.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
