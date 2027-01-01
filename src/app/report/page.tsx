import type { Metadata } from "next";
import { ReportForm } from "@/components/ReportForm";

export const metadata: Metadata = {
  title: "権利侵害・非同意コンテンツの通報",
  description: "権利侵害や非同意が疑われる掲載内容の通報窓口です。",
};

export default function ReportPage() {
  return (
    <main className="wrap legalPage">
      <p className="kicker">REPORT</p>
      <h1>権利侵害・非同意コンテンツの通報</h1>
      <p className="lead">
        著作権侵害、肖像権侵害、非同意が疑われる内容を見つけた場合は通報してください。緊急性が高い場合は販売元および関係機関への連絡もご検討ください。
      </p>
      <ReportForm kind="rights" title="権利侵害・非同意コンテンツの通報" />
      <p className="notice">
        メール: <a href="mailto:170.marrongroup@gmail.com">170.marrongroup@gmail.com</a>
      </p>
    </main>
  );
}
