---
title: プロジェクトの表記規則
description: Cerune.toml の構文プロファイルで許可する表記を指定します。規則が適用されるファイルと、構文、表記、型、整形結果の各検査が何を調べるかを説明します。
---

プロジェクトで使う[構文プロファイル](/syntax/overview/)は、`Cerune.toml` の `[syntax]` に書きます。例えば宣言には必ず `let` を付け、型を推論するときは `infer` を省く、と決めておくと、どのファイルでも同じ目印で宣言を探せます。プロジェクトの検査、整形、エディタの診断にこの設定を使えます。

## 許可する表記と禁止する表記

公開版 v0.13.0 では `let` と `infer` を個別に指定できます。両方に同じ三つの選択肢があります。例えば `infer = "required"` が対象にするのは、型を推論する宣言です。`limit: i64 = 500;` のような型名はそのまま書けます。

| 設定値 | 検査で認める表記 | 整形時の扱い |
| --- | --- | --- |
| `optional`（既定） | 語の有無を宣言ごとに選べる | 元の表記を保つ |
| `required` | 語を付けた宣言だけを認める | 足りない語を補う |
| `forbidden` | 語を省いた宣言だけを認める | 書かれた語を取り除く |

v0.14.0 開発版では次の 3 項目も指定できます。どれも既定の `either` では両方の書き方を認め、整形時には元の表記を保ちます。

| 項目 | 対象 | 表記をそろえるときの指定 |
| --- | --- | --- |
| `blocks` | 名前付き関数、`if` 文、ループなどで文を含む本体 | `braces` で波括弧、`indent` で字下げ |
| `conditions` | `if` 文、`else if`、`while`、`if` 式の条件全体 | `parenthesized` で丸括弧を付け、`bare` で省略できる丸括弧を外す |
| `function_bodies` | `return 式;` だけで値を返す名前付き関数と定数関数 | `block` で `return` 文を使い、`expression` で `=> 式;` と書く |

## 設定が適用されるファイル

| 操作やファイル | 適用される規則 |
| --- | --- |
| 単独の `cerune run`、`check`、`fmt` | 近くに `Cerune.toml` があっても文法で使える表記を認める。整形にはコマンドで指定した設定を使う |
| `cerune repl`（開発版） | 起動時に[対話入力の設定](/syntax/overview/#対話入力で使う表記を選ぶ)を読み、入力したプログラムに適用する。初期設定は Freeform |
| `project check`、`project run`、`project test`、`project graph`、`project build`、`project pack` | 各操作で読む入口と、そこから相対パスで読むプロジェクト内のソースに `[syntax]` を適用する |
| `pkg:` で取り込む依存パッケージと、その中から相対パスで読むファイル | 提供された表記のまま読み込む。依存先の規則で検査するときは、そのパッケージの `Cerune.toml` を指定する |
| `std:` で取り込む標準モジュール | コンパイラに同梱されたソースをそのまま使う |

`project fmt` では `[sources]` の `roots` に含まれる `.ceru` ファイルを一つ、プロジェクトからの相対パスで指定します。入口からまだ読み込んでいないファイルも整形できます。

## 構文解析から型検査まで

1. ファイルを読むとき、Cerune は文法とモジュールの規則を確かめます。例えば `let grams: = ;` には `=` の後に初期値が必要です。
2. 宣言、ブロック、条件、関数の本体の表記を `[syntax]` と照合します。規則に合わない箇所が複数あれば、ファイルの先頭に最も近いものを示します。
3. 検査を通ったプログラムでは、名前が何を指すかを調べ、式や変数の型を確かめます。

`project check` は元のファイルを読んで診断します。`project fmt` は構文を解析できるファイルから整形案を作るので、表記の検査で指摘を受けたファイルにも使えます。`project fmt` に `--check` を付けて調べるのは、空白や改行も含めて整形案と元のファイルが一致するかどうかです。

## 変数宣言の表記とプロジェクトの検査

[公開版 v0.13.0](/guide/getting-started/) で、荷物が 500 g を超えたら `review` と表示するアプリを作ります。空の作業フォルダーを用意します。

```sh
mkdir syntax-demo
cd syntax-demo
mkdir src
```

`syntax-demo` に `Cerune.toml` を保存します。`[targets.review]` の `entry` がアプリ名 `review` と入口のファイルを結びます。`[syntax]` には `let` を必須とし、`infer` を禁止する規則を指定します。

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

`src` に次のプログラムを保存します。2 行目の `grams` の型は初期値から決まり、3 行目の `limit` には型名 `i64` が書いてあります。

```cerune title="syntax_project.ceru"
fn main() -> void {
    grams: infer = 550;
    limit: i64 = 500;
    if grams > limit {
        print("review");
    }
}
```

### 単独実行とプロジェクトの診断

`syntax-demo` でファイル名を指定して実行すると、元の宣言のまま結果を確認できます。

```sh
cerune run src/syntax_project.ceru
```

```text
review
```

次はプロジェクトを検査します。`--allow-read .` は、現在のフォルダー内でプロジェクトが指定したソースの読み取りを許可します。

```sh
cerune project check --manifest Cerune.toml --allow-read .
```

最初の診断は `src/syntax_project.ceru:2:5`、つまり 2 行 5 列の `grams` を指します。`let` を補ってもう一度検査すると、次は `infer` が指摘されます。

| 2 行目の宣言 | `project check` の結果 |
| --- | --- |
| `grams: infer = 550;` | `grams` の位置に `--let show` の案内が出る |
| `let grams: infer = 550;` | 2 行 16 列の `infer` に `--infer hide` の案内が出る |
| `let grams: = 550;` | 次の `limit` の宣言に `let` が必要だと分かる |

### 表記の修正と整形結果の検査

診断に出た `--let show` と `--infer hide` は、[単独ファイルの整形](/syntax/formatting/)に使えるオプションです。`project fmt` なら、両方の指定を `Cerune.toml` から読み取れます。まず整形案を表示します。

```sh
cerune project fmt src/syntax_project.ceru --manifest Cerune.toml --allow-read .
```

`grams` は `let grams: = 550;`、`limit` は `let limit: i64 = 500;` になります。`--write` で保存し、検査して実行します。

```sh
cerune project fmt src/syntax_project.ceru --manifest Cerune.toml --allow-read . --write
cerune project check --manifest Cerune.toml --allow-read .
cerune project run review --manifest Cerune.toml --allow-read .
```

検査で `review` に `OK` が付き、実行すると `review` が表示されます。次に、2 行目だけを表のように変え、上の `project check` と、`--write` を `--check` に置き換えた `project fmt` を試します。

| 2 行目の宣言 | `project check` | `project fmt` に `--check` を指定 |
| --- | --- | --- |
| `let grams:=550;` | 通る | 空白を補うため `needs formatting` と表示する |
| `let grams: i64 = true;` | `i64` の変数に `bool` を渡したと報告する | 通る |

確認したら `let grams: = 550;` に戻します。

## エディタでの診断と整形

[エディタの LSP クライアント](/guide/projects/#言語サーバーによる依存ファイルの検査)で、言語 ID を `cerune`、作業フォルダーを `syntax-demo` に設定します。言語サーバーの起動コマンドには次の行を指定します。

```sh
cerune project lsp review --manifest Cerune.toml --allow-read .
```

`src/syntax_project.ceru` を開き、2 行目の `let` を消すと、保存前に `grams` に診断が出ます。サーバーは `review` が読み込むファイルを、編集中の内容で検査します。「ドキュメントのフォーマット」で `let` を補い、保存します。

`src` 内では、`review` からまだ読み込んでいないファイルにも同じ整形規則が効きます。依存先のファイルや仮想文書は文書ごとに診断し、各箇所の表記を保って整形します。`Cerune.toml` の変更後はサーバーを再起動します。

## 開発版でのブロックと条件の指定

[v0.14.0 開発版](/examples/preview/#ソースから開発版を実行する)で試すときは、上で作った `syntax-demo` を `Cargo.toml` と同じ場所にコピーします。コピー先の `Cerune.toml` で、`[syntax]` の `let` と `infer` の下に次の 3 行を加えます。

```toml
blocks = "indent"
conditions = "parenthesized"
function_bodies = "expression"
```

コピーした `src/syntax_project.ceru` の先頭に次の関数を加え、`main` の中の `if grams > limit {` を `if over_limit(grams, limit) {` に変えます。

```cerune
fn over_limit(grams: i64, limit: i64) -> bool {
    return grams > limit;
}
```

`Cargo.toml` のあるフォルダーで、次のコマンドを一つずつ実行します。最初の検査では、1 行 47 列の `{` に `--function-bodies expression` の案内が出ます。次のコマンドで、5 項目の設定に合わせた整形案を確認します。

```sh
cargo run --locked --bin cerune -- project check --manifest syntax-demo/Cerune.toml --allow-read syntax-demo
cargo run --locked --bin cerune -- project fmt src/syntax_project.ceru --manifest syntax-demo/Cerune.toml --allow-read syntax-demo
```

`over_limit` は `fn over_limit(grams: i64, limit: i64) -> bool => grams > limit;` になります。複数の文を実行する `main` は `fn main() -> void:` で始まり、条件は `if (over_limit(grams, limit)):` になります。外側の丸括弧は条件全体を囲み、内側の丸括弧は関数に渡す引数を囲みます。

整形案を保存して検査と実行を続けます。

```sh
cargo run --locked --bin cerune -- project fmt src/syntax_project.ceru --manifest syntax-demo/Cerune.toml --allow-read syntax-demo --write
cargo run --locked --bin cerune -- project check --manifest syntax-demo/Cerune.toml --allow-read syntax-demo
cargo run --locked --bin cerune -- project run review --manifest syntax-demo/Cerune.toml --allow-read syntax-demo
```

検査で `review` に `OK` が付き、実行すると `review` が表示されます。次に `function_bodies` を `"block"` に変えてもう一度整形案を見ると、`blocks = "indent"` に従って `over_limit` の見出しが `:` で終わり、次の行の `return grams > limit;` が一段深くなります。
