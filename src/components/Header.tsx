import Link from "next/link";
import { CategoryNav } from "@/components/CategoryNav";

const desktopLinks = [
  { href: "/sale", label: "セール" },
  { href: "/ranking", label: "人気" },
  { href: "/new", label: "新着" },
  { href: "/free", label: "無料動画" },
  { href: "/genres", label: "ジャンル" },
  { href: "/creators", label: "クリエイター" },
];

const mobileLinks = [
  { href: "/", label: "ホーム" },
  { href: "/sale", label: "セール" },
  { href: "/genres", label: "ジャンル" },
  { href: "/ranking", label: "ランキング" },
  { href: "/creators", label: "作者" },
];

export function Header() {
  return (
    <>
      <div className="siteNoticeBar">
        <div className="wrap siteNoticeInner">
          <span>18歳以上向け</span>
          <span className="prBadge">【PR】広告・アフィリエイトを含みます</span>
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
            {desktopLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <CategoryNav />
      <nav className="mobileNav" aria-label="メイン">
        {mobileLinks.map((link) => (
          <Link key={`${link.href}-${link.label}`} href={link.href}>
            {link.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
