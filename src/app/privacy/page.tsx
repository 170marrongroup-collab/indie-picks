import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "プライバシーポリシー",
  description: "H-IT（H-ITEM TREND）のプライバシーポリシーです。",
};

export default function PrivacyPage() {
  return (
    <main className="wrap legalPage">
      <p className="kicker">PRIVACY</p>
      <h1>プライバシーポリシー</h1>
      <p className="lead">
        当サイトにおける情報の取り扱いについて説明します。
      </p>

      <section>
        <h2>1. 取得する情報</h2>
        <p>
          作品詳細や販売ページへのクリック、参照元、ブラウザの種類など、サイト改善とランキング算出に必要な最小限のアクセス情報を記録することがあります。氏名・住所・決済情報は取得しません。
        </p>
      </section>

      <section>
        <h2>2. Cookie</h2>
        <p>
          年齢確認の結果を記憶するため、および管理画面のログイン状態を保持するためにCookieを使用します。年齢確認Cookieの有効期間は30日です。
        </p>
      </section>

      <section>
        <h2>3. 利用目的</h2>
        <p>
          取得した情報は、ランキングの改善、不正利用の防止、サイト運営のために利用します。広告配信事業者へ個人を特定できる情報を販売することはありません。
        </p>
      </section>

      <section>
        <h2>4. 外部サービス</h2>
        <p>
          作品データの取得・保存にSupabaseを、販売ページへの案内に各アフィリエイトサービスを利用します。販売ページへ移動した後の情報の取り扱いは、各サービスのポリシーに従います。
        </p>
      </section>

      <section>
        <h2>5. 安全管理</h2>
        <p>
          管理用の秘密鍵やパスワードはサーバー側でのみ扱い、公開ページには出しません。
        </p>
      </section>

      <section>
        <h2>6. お問い合わせ</h2>
        <p>
          個人情報の取り扱いに関するお問い合わせは、H-ITEM TREND 運営事務局（
          <a href="mailto:170.marrongroup@gmail.com">
            170.marrongroup@gmail.com
          </a>
          ）までご連絡ください。
        </p>
      </section>
    </main>
  );
}
