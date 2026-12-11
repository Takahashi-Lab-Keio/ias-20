# IAS-20 ウェブサイト：GitHub Pages 公開・更新手順

IAS-20／IAS-2027 の英語版ウェブサイトを、GitHub Pages で公開するための一式です。

**公開先候補は `Takahashi-Lab-Keio/ias2027` です。このファイル一式を用意した時点では、リポジトリの作成や公開完了を示すものではありません。** 実際の公開URLは、GitHubのデプロイ成功画面で確認してください。

## 収録内容

- 9ページ：Home、CFP、Program、Speakers、Awards、Venue、Registration、Sponsorship & Exhibition、Organizers
- 共通の日程・委員長・連絡先データ
- 日吉キャンパスの写真とライセンス情報
- 会期を登録するICSカレンダーファイル
- GitHub Actionsによる生成・チェック・公開の設定

会期は **2027年11月27〜30日**、会場は **慶應義塾大学日吉キャンパス（Yokohama, Japan）**、実行委員長は **Masaki Takahashi / Organizing Committee Chair** としています。未定事項は **TBD / Coming Soon**、会期以外の準備日程は **Tentative** と表示しています。

## 初回公開

### 1. 公開先を用意する

Organization `Takahashi-Lab-Keio` 内で、サイト用リポジトリ `ias2027` を作成するか、使用を許可された既存リポジトリを選びます。Organizationの設定によっては、リポジトリ作成、Pages設定、GitHubアプリの導入に管理者の操作が必要です。

GitHub FreeでPagesを利用する場合は、公開リポジトリを使用します。非公開リポジトリを公開元にする場合は、対応するプランを確認してください。

### 2. ファイルをリポジトリの直下へ置く

ZIPを展開し、**`IAS20_GitHub_Pages` フォルダの中身**をリポジトリの直下に配置します。包みのフォルダ自体を1階層上に残すと、ワークフローが正しい場所から実行されません。

リポジトリ直下に、次の項目が見える状態にします。

| 項目 | 用途 |
| --- | --- |
| `.github/workflows/deploy-pages.yml` | GitHub Actionsの設定 |
| `content/site-data.json` | 共通の内容・日程 |
| `build-site.mjs` | HTMLとカレンダーの生成 |
| `scripts/check-site.mjs` | リンク・日程・カレンダーのチェック |
| `dist/` | 公開するHTMLと画像等 |
| `README_JA.md` / `README.md` | 更新・公開の説明 |
| `LICENSES.md` | 写真の出典・ライセンス |
| `AGENTS.md` | ChatGPT/Codexなどへの編集方針 |

Gitを使う場合は `git add .` で `.github/` などのドットから始まる項目も含めて登録します。ブラウザーでアップロードする場合も `.github/workflows/deploy-pages.yml` が配置されたことを確認してください。ファイルは `main` ブランチへ登録します。

### 3. Pagesの公開元を設定する

リポジトリの管理・設定権限を持つ担当者が、次を選びます。

**Settings → Pages → Build and deployment → Source → GitHub Actions**

この構成では、Pagesのフォルダ選択で `dist` を指定するのではなく、GitHub Actionsが `dist/` を公開対象として渡します。Organization側でActionsの利用が制限されている場合は、管理者に公式の `actions/checkout`、`actions/setup-node`、`actions/upload-pages-artifact`、`actions/deploy-pages` の利用を確認してください。

### 4. 初回デプロイを実行する

`main` への更新時にワークフローが実行されます。Pages設定前の初回実行で失敗していた場合は、設定後に **Actions → Build and publish IAS-20 → Run workflow** から `main` を指定して実行します。

処理の流れは「HTML・ICS生成 → 内部リンクと日程のチェック → `dist/` のアップロード → Pages公開」です。**Publish to GitHub Pages** の成功と、表示された公開URLを確認します。

このワークフローには個人アクセストークンや秘密情報の登録は不要です。GitHub Actionsが用意する権限を使用します。通常のビルドはリポジトリの読み取りのみで動作し、公開ジョブだけにPages公開と認証用の権限を付けています。

## 日常の更新

### 変更する場所

| 更新内容 | 編集対象 |
| --- | --- |
| 会期 | `content/site-data.json` の `startDate` / `endDate` |
| Important Dates | 同ファイルの `dates` 配列 |
| 委員長情報・共通連絡先 | 同ファイルの `chair` / `contact` |
| 各ページの本文・未定項目・Tentative表示文 | `build-site.mjs` |
| 配色・余白・レスポンシブ表示 | `dist/assets/styles.css` |
| モバイルメニュー | `dist/assets/site.js` |

本文を更新するときは、生成済みHTMLだけでなく編集元に反映します。日付は `YYYY-MM-DD` 形式を維持してください。締切延長を正式に決めた場合は、日程データと関連する案内文を一緒に更新します。

### 生成とチェック

Node.js 24を使い、リポジトリの直下で実行します。追加ライブラリのインストールは不要です。

```bash
node build-site.mjs
node scripts/check-site.mjs
```

`dist/` 内のHTMLとICSが再生成され、内部リンク・ページ内アンカー・掲載日程・カレンダーの対応を確認します。編集元と再生成したファイルを一緒にコミットしてください。

必要に応じ、静的ファイルサーバーで `dist/` を開いて画面も確認します。Pythonが利用できる場合の例です。

```bash
python3 -m http.server 8000 --directory dist
```

### 委員会で確認して公開する

通常は変更用ブランチとPull Requestを使い、高橋先生またはウェブ担当委員が差分を確認できる形にします。Pull Requestでは生成・チェックだけを実行します。`main` への反映、または `main` での手動実行が公開の契機になります。個別の公開・更新指示がある場合は、その指示に沿って進めます。

ChatGPT/Codexへの依頼例：

> IAS-20のImportant Datesを添付の日程表に合わせて変更してください。共通データからHTMLを再生成し、CFPとRegistrationを含むページの整合性を確認して、変更内容をまとめてください。

GitHubへの直接反映には、対象リポジトリへのアクセスと書き込み権限を持つ環境が必要です。参照だけの接続でも、修正内容や更新ファイルの作成は別途行えます。

## 写真

日吉キャンパスの銀杏並木の写真は高橋正樹が撮影し、IAS-20サイト用に提供したものです。人物をAIによる画像編集で削除した承認済み画像は `dist/assets/hiyoshi-ginkgo-edited.webp` にあり、表示範囲と色調はCSSで調整しています。撮影者の表記と利用範囲については `LICENSES.md` を参照してください。

## 公式資料

- [GitHub Pagesの公開元設定](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [GitHub Pagesのカスタムワークフロー](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
- [GitHub Pagesについて](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
