---
title: プロジェクトの表記を検査する
description: Cerune.toml に宣言の書き方を指定し、単独実行とプロジェクトの検査を比べます。整形とエディタにも同じ設定を使います。
---

500 g を超えた荷物を見つけると `review` と表示するアプリを作ります。チームでは「宣言に `let` を付け、型を推論するときは `infer` を省く」と決めました。まず [公開版 v0.13.0](/guide/getting-started/) で、元のプログラムをそのまま実行し、次にチームの設定で検査してみましょう。

## 設定と入口を用意する

空の作業フォルダーを作ります。

```sh
mkdir syntax-demo
cd syntax-demo
mkdir src
```

`syntax-demo` に `Cerune.toml` を保存します。`[targets.review]` の `entry` が、アプリ名 `review` と最初に読むファイルを結びます。`[syntax]` に[宣言の書き方](/syntax/overview/)を指定します。

```toml
schema = 1

[project]
name = "parcels"

[sources]
roots = ["src"]

[targets.review]
kind = "application"
entry = "src/syntax_project.ceru"

[syntax]
let = "required"
infer = "forbidden"
```

`required` はその語を付け、`forbidden` は省く指定です。どちらも使いたい場合は、その項目を `optional` にします。

次のファイルを、`[sources]` の `roots` に指定した `src` に保存します。2 行目の `grams` の型は初期値から決まります。3 行目では `limit` の型を `i64` と明記しています。

```cerune title="syntax_project.ceru"
fn main() -> void {
    grams: infer = 550;
    limit: i64 = 500;
    if grams > limit {
        print("review");
    }
}
```

## 同じファイルを二つのコマンドで読む

`syntax-demo` でファイル名を指定して実行します。単独の `run` では、近くに `Cerune.toml` があっても、文法で使える表記を自由に組み合わせられます。

```sh
cerune run src/syntax_project.ceru
```

```text
review
```

次は `Cerune.toml` に登録したアプリを検査します。`--allow-read .` は、現在のフォルダー内でプロジェクトが指定したソースの読み取りを許可します。

```sh
cerune project check --manifest Cerune.toml --allow-read .
```

Cerune はまず文法を確かめます。例えば `let grams: = ;` なら、`=` の後に初期値が必要です。上のプログラムは文法に合うので、表記の検査に進みます。

最初の診断は `src/syntax_project.ceru:2:5`、つまり 2 行 5 列の `grams` を指します。`--let show` は宣言に `let` を付けるための整形オプションです。

| 2 行目の宣言 | この宣言を検査した結果 |
| --- | --- |
| `grams: infer = 550;` | `grams` の前に `let` を付けるよう案内が出る |
| `let grams: infer = 550;` | 2 行 16 列の `infer` に `--infer hide` の案内が出る |
| `let grams: = 550;` | 設定に合うので、次の `limit` の宣言へ進む |

## 修正案を確認して保存する

`project fmt` は指定したファイルを `[syntax]` に合わせます。まず整形案を表示します。

```sh
cerune project fmt src/syntax_project.ceru --manifest Cerune.toml --allow-read .
```

`grams` は `let grams: = 550;`、`limit` は `let limit: i64 = 500;` になります。`limit` の型名はそのまま残ります。次に `--write` でこのファイルに保存し、検査して実行します。

```sh
cerune project fmt src/syntax_project.ceru --manifest Cerune.toml --allow-read . --write
cerune project check --manifest Cerune.toml --allow-read .
cerune project run review --manifest Cerune.toml --allow-read .
```

検査で `review` に `OK` が付き、実行すると整形前と同じ `review` が表示されます。

整形後の 2 行目を `let grams: i64 = true;` に変えて、もう一度 `project check` を試してください。表記は設定に合いますが、型検査で整数 `i64` に真偽値 `bool` を渡したことが分かります。確認後は `let grams: = 550;` に戻します。

## 読み込むファイルと設定の関係

| ファイル | 設定の使い方 |
| --- | --- |
| 入口と、そこから相対パスで読み込むプロジェクト内のソース | `project check`、`project run`、`project build`、`project pack` が、それぞれの操作で読むソースに `[syntax]` を適用する |
| `pkg:` で取り込む依存パッケージと、その中から相対パスで読むファイル | 提供された表記で読み込む。依存先の表記を検査するときは、そのパッケージの `Cerune.toml` を指定する |
| `std:` で取り込む標準モジュール | コンパイラに同梱されたソースをそのまま使う |

## エディタで同じ修正案を受け取る

[エディタの LSP クライアント](/guide/projects/#エディタで依存ファイルも検査する)で、言語 ID を `cerune`、作業フォルダーを `syntax-demo` に設定します。言語サーバーの起動コマンドには次の行を指定します。

```sh
cerune project lsp review --manifest Cerune.toml --allow-read .
```

`src/syntax_project.ceru` を開き、2 行目の `let` を消してみましょう。サーバーは `review` が読むファイルを編集中の内容で検査するので、保存前に `grams` に診断が出ます。エディタで「ドキュメントのフォーマット」を実行し、`let` が戻ったら保存します。

`src` の中では、`review` からまだ読み込んでいないファイルにも整形を依頼できます。依存パッケージのファイルや仮想文書は一つの文書として扱い、元の表記を保って整形します。`Cerune.toml` を変更したら言語サーバーを再起動します。

## 開発版でブロックと条件もそろえる

[v0.14.0 開発版](/examples/preview/#ソースから開発版を実行する)で試すときは、上で作った `syntax-demo` を `Cargo.toml` と同じ場所にコピーします。コピー先の `Cerune.toml` の `[syntax]` に次の 2 行を追加します。

```toml
blocks = "indent"
conditions = "parenthesized"
```

`Cargo.toml` のあるフォルダーから、開発版で整形案を確認します。

```sh
cargo run --locked --bin cerune -- project fmt src/syntax_project.ceru --manifest syntax-demo/Cerune.toml --allow-read syntax-demo
```

関数の先頭は `fn main() -> void:`、条件は `if (grams > limit):` になります。`blocks` で本体を字下げにし、`conditions` で条件全体を丸括弧で囲んだ結果です。

[単独ファイルの整形](/syntax/formatting/)で、同じ設定をコマンドから指定し、整形の前後で実行結果を比べてみましょう。
