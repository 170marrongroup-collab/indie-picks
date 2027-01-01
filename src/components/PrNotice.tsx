export function PrNotice({ compact = false }: { compact?: boolean }) {
  return (
    <p className={compact ? "prNotice compact" : "prNotice"}>
      【PR】このリンクはアフィリエイト広告です。販売ページでの購入等により、当サイトが紹介報酬を受け取る場合があります。
    </p>
  );
}
