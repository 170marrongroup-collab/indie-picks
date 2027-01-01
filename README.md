# H-IT / H-ITEM TREND

個人・同人作品の発見メディア（Next.js + Supabase）。

## 起動

```bash
npm install
cp .env.example .env.local
npm run dev
```

環境変数が無い場合でも、モックデータで画面確認できます。

## 主な画面

- TOP / ランキング / 新着 / ジャンル / クリエイター / 作品詳細
- 年齢確認、利用規約、プライバシーポリシー、運営者情報
- 管理画面（`/admin-login`）

## Supabase

1. 新規でも既存でも、`supabase/schema.sql` を SQL Editor で実行できます
2. 既存DBでも再実行できます。足りない列は追加し、すでにおすすめジャンルがある場合はそれを残します
3. 次の環境変数をホストに設定
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`（anon / publishable key）
   - `SUPABASE_SECRET_KEY`（service role。ブラウザに出さない）
   - `ADMIN_PASSWORD`

クリック記録テーブル名は既存実装に合わせて `click_events` です。

動画・MyFans向けの列を足したあとは、同じ `supabase/schema.sql` をもう一度 SQL Editor で実行してください。追加されるのは `works.sample_embed_url` / `duration_minutes` / `floor_slug` と、`creators.affiliate_url` / `image_url` / `image_permission` / `platform_slug` / `is_featured` です。

## FANZA 自動同期

GitHub Actions（`.github/workflows/fanza-sync.yml`）が `node scripts/sync-fanza.mjs` を実行します。

必要な Secrets:

- `DMM_API_ID`
- `DMM_AFFILIATE_ID`
- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_SECRET_KEY`

ローカル実行:

```bash
npm run sync:fanza
```

環境変数が無い場合は、同期せずエラー終了します。

## MyFans

公開の商品APIは使わず、管理画面から手動登録します。

- アフィリエイトURL
- タイトル
- クリエイター名
- 掲載許可のあるサムネイルURL
- 価格
- ジャンル

## 公開前チェック

- 年齢確認ゲート
- PR / アフィリエイト表記
- 利用規約・プライバシーポリシー・運営者情報
- アフィリエイトリンクの `rel="sponsored nofollow"`
- 運営者情報ページの連絡先確認
