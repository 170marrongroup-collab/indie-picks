import Link from "next/link";

const tabs = [
  { href: "/sale", label: "セール" },
  { href: "/ranking", label: "人気" },
  { href: "/new", label: "新着" },
  { href: "/free", label: "無料サンプル" },
  { href: "/creators", label: "クリエイター" },
  { href: "/genres", label: "ジャンル" },
];

export function CategoryNav() {
  return (
    <nav className="categoryNav" aria-label="カテゴリ">
      <div className="wrap categoryNavInner">
        {tabs.map((tab) => (
          <Link key={tab.href} href={tab.href}>
            {tab.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
