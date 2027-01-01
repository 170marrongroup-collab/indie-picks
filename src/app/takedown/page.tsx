import type { Metadata } from "next";
import { ReportForm } from "@/components/ReportForm";

export const metadata: Metadata = {
  title: "掲載停止・削除依頼",
  description: "クリエイターや権利者からの掲載停止・削除依頼を受け付けます。",
};

export default function TakedownPage() {
  return (
    <main className="wrap legalPage">
      <p className="kicker">TAKEDOWN</p>
      <h1>掲載停止・削除依頼</h1>
      <p className="lead">
        ご自身の作品やクリエイター情報の掲載停止・削除をご希望の場合は、下記フォームまたはメールでご連絡ください。確認後、速やかに対応します。
      </p>
      <ReportForm kind="takedown" title="掲載停止・削除依頼" />
      <p className="notice">
        メール: <a href="mailto:170.marrongroup@gmail.com">170.marrongroup@gmail.com</a>
      </p>
    </main>
  );
}
