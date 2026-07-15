# Auriga Labs — ブランディングページ

> 星をつなぐように、創作をつなぐ。
> Auriga Labs の全プロダクト（Studio / Sound / Paint / Tools / Assets / Cloud）を紡ぐブランドサイト。

## 構成

ビルド不要の静的サイト（姉妹アプリと同じく Vanilla JS・バンドラーなし）。

| ファイル | 役割 |
| --- | --- |
| `index.html` | ページ本体（ヒーロー星図 / プロダクト / ブランドストーリー / プリンシプル） |
| `style.css` | スタイル。夜空パレットは各アプリのファビコン・スプラッシュと共通 |
| `main.js` | 星空 canvas（まばたき・パララックス・流れ星）/ スクロールリビール / 星図⇔カード連動 |
| `favicon.svg` | 御者座の五角形シンボル（各アプリの favicon-symbol と同系） |

## デザインの決めごと

- **モチーフ**: 御者座（Auriga）。五角形の各星 = 各プロダクト。
  - Capella（金 `#FFD93B`）= Studio / ι（紫 `#8F7BFF`）= Sound / ε（桃 `#FF6B93`）= Paint
  - θ（水色 `#4FB3D9`）= Tools / β（橙 `#FF9F2E`）= Assets / 小ヤギ ζ・η = Cloud・Docs
- **背景**: `#0B0620` → `#131521`（Studio スプラッシュと同色）。
- `prefers-reduced-motion` でアニメーションを停止（星座線は完成状態で静止表示）。

## デプロイ

`/var/www/auriga-labs/` に 4 ファイルをそのまま配置（Apache / `auriga.conf`）。
cloudflared 経由で `localhost:8060` → **auriga.studio** に公開される。

各アプリへのリンク先: `app.` (Studio) / `sound.` / `paint.` / `tools.` / `assets.` / `docs.auriga.studio`
