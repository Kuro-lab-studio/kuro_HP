# KUROLABTEAM 公式サイト

「PLAY THE LAB.」をテーマにしたKUROLABTEAMの公式サイトです。カラフルなブロックをモチーフにしたデザインと遊び心のある操作で、研究・開発・創作の活動や成果を分かりやすく紹介します。チームルール、メンバー募集、個人情報の案内は独立したページで公開しています。

## 公開サイト

公開URL: https://kurolabs.cc.cd/
GitHub Pages: https://kuro-lab-studio.github.io/kuro_HP/（独自ドメインへ転送されます）

## ファイル構成

- `index.html` — ブランドサイトのトップページ
- `team-members.js` — 本人の確認・同意を得た公開用メンバー紹介データ
- `team-rules.html` — チームルール
- `join.html` — メンバー募集の案内
- `privacy.html` — 個人情報の扱い
- `styles.css` — サイト全体のスタイル
- `interactive.js` / `interactive.css` — ブロックの物理演出、隠しターミナルなどの操作
- `logo.svg` — KUROLABTEAMの横組みロゴ
- `logo-mark.svg` — 黒猫と軌道のシンボルロゴ
- `favicon.svg` — ブラウザー用アイコン
- `ogp.svg` — URL共有時のプレビュー画像
- `robots.txt` — 検索クローラー向け設定
- `sitemap.xml` — 検索エンジン向けサイトマップ

## 更新方法

1. ロゴを変更する場合は `logo.svg` と `logo-mark.svg` を更新します。ファビコンとSNS共有画像もデザインをそろえます。
2. メンバー紹介は `team-members.js`、それ以外のページ内容は `index.html` または各案内ページの該当箇所を編集します。
3. 作品は公開許可のあるスクリーンショット・説明・リンクだけを掲載します。
4. メンバーは公開用ニックネームを基本とし、本人の確認を得た情報だけを掲載します。サンプルデータは公開版に含めません。
5. お知らせには実際の日付と内容を記載します。
6. 公開前にスマートフォンとPCの両方で表示・リンク・キーボード操作を確認します。

トップページでは `/` または `` ` `` キーで隠しターミナルを開き、`help` で操作一覧を確認できます。

### ターミナルで簡単なプログラミング

ターミナルでは、計算、変数、繰り返し、条件分岐、複数コマンドの実行を利用できます。

```text
help
help guide
help calc
help let
help repeat
help if
help run
```

基本的な使い方は次の通りです。

```text
let x = 5
calc x * 2 + 3
print $x
repeat 3 echo ひらめき
if x >= 5 then echo 合格
run let y = 2; repeat 5 calc y ** $i
```

- `let`：変数を作ります（例：`let x = 10`）
- `set`：変数の値を変更します（例：`set x = x + 1`）
- `calc`：式を計算します（例：`calc 10 + 5 * 2`）
- `print`：変数や値を表示します（例：`print $x`）
- `echo`：文字や変数を表示します（例：`echo xは$xです`）
- `vars`：作成済みの変数一覧を表示します
- `unset`：変数を削除します（例：`unset x`）
- `repeat`：コマンドを繰り返します（例：`repeat 3 echo 研究しよう`）
- `if`：条件が真の場合だけコマンドを実行します（例：`if 2 > 1 then echo 正しい`）
- `run`：セミコロン区切りで複数のコマンドを実行します
- `;`：ターミナルの入力欄で複数のコマンドを並べる区切りとして使えます

## GitHub Pages

GitHubリポジトリの Settings → Pages で、公開元を `main` ブランチのルート（`/`）に設定します。カスタムドメインを設定した場合は、`index.html` の canonical / OGP URL、`robots.txt`、`sitemap.xml` のURLも同じドメインに更新してください。

## 外部サービス・プライバシー

- Webフォント読み込みにGoogle Fontsを使用しています。
- サイト上に入力フォームやアクセス解析タグは設置していません。
- 公開GitHub Issueは誰でも閲覧できます。個人情報や非公開の連絡内容を投稿しないでください。

## ライセンス

このリポジトリのうち、KUROLABが権利を保有または管理するオリジナル素材には [KUROLAB Proprietary License (KPL-1.0)](LICENSE) が適用されます。第三者のライブラリ・素材・貢献物などは、それぞれの権利者および個別ライセンスが優先します。詳細は `LICENSE` を確認してください。
