---
title: 構文プロファイルで表記を選ぶ
description: 500 g を超える荷物を数えながら、宣言の let と infer、ブロックの字下げ、条件の丸括弧がどこに効くかを確かめます。
---

荷物を数える変数を `mut count: = 0;` と書く人も、`let mut count: infer = 0;` と書く人もいます。どちらも整数の `0` から始め、荷物を見つけるたびに値を更新できます。Cerune の文法で使える書き方のうち、プロジェクトでどれを使うかを選ぶ設定が、構文プロファイル（Syntax Profile）です。

## 500 g を超える荷物を数える

[公開版 v0.13.0](/guide/getting-started/) で次のプログラムを実行します。`borrow weights` で[配列](/reference/arrays/)を借り、`for` で先頭から重さを一つずつ `grams` に取り出します。`if` の条件が成り立つたびに `count` に 1 を足します。

```cerune title="syntax_count.ceru"
weights: = [500, 550, 700, 480, 550];
mut count: = 0;
for (grams: in borrow weights) {
    if grams > 500 {
        count = count + 1;
    }
}
print(count);
```

```sh
cerune run syntax_count.ceru
```

```text
3
```

500 g ちょうどの荷物は条件から外れます。550 g の荷物は 2 個とも数えるので、700 g の荷物と合わせて 3 個です。

## 宣言に付ける語を選ぶ

2 行目を次の表のどれかに置き換えて、もう一度実行してみましょう。公開版 v0.13.0 では `let` と `infer` をそれぞれ選べます。

| `let` の有無 | `infer` を省く | `infer` を書く |
| --- | --- | --- |
| 省く | `mut count: = 0;` | `mut count: infer = 0;` |
| 書く | `let mut count: = 0;` | `let mut count: infer = 0;` |

`let` は宣言の先頭に付きます。`infer` は `:` の後で、型を処理系に推論させることを示します。省いても、ここでは初期値 `0` から `i64` と決まります。型名を書いた `let mut count: i64 = 0;` に効くのは `let` の設定だけです。

どの宣言にも `mut` があるのは、ループの中で `count` に新しい値を代入するためです。試しに 2 行目の `mut` を外すと、5 行目の `count` を指して、変更できない変数への代入だと診断が出ます。確認したら `mut` を戻します。

`for` で宣言する `grams` にも `let` と `infer` を付けられます。こちらは配列の要素から型が決まります。

## ブロックと条件の書き方を選ぶ

[v0.14.0 開発版を用意](/examples/preview/#ソースから開発版を実行する)すると、さらに `blocks` と `conditions` を選べます。先ほどの処理に `let` と `infer` を付け、字下げと丸括弧を使った例です。`Cargo.toml` と同じフォルダーに保存します。

```cerune title="syntax_indent.ceru"
let weights: infer = [500, 550, 700, 480, 550];
let mut count: infer = 0;
for (let grams: infer in borrow weights):
    if (grams > 500):
        count = count + 1;
print(count);
```

```sh
cargo run --locked --bin cerune -- run syntax_indent.ceru
```

```text
3
```

- `blocks` は、`for` や `if` の本体を波括弧で囲むか、字下げで示すかを選びます。ここでは見出しの末尾に `:` を置き、本体を 1 段につきスペース 4 個分字下げしました。`print(count);` は `for` と同じ位置に戻っているので、ループの後で一度だけ実行します。
- `conditions` は、`if`、`else if`、`while` の条件全体を丸括弧で囲むかを選びます。上の例では `grams > 500` を囲みました。`for` の見出しや `print(count)` の丸括弧はどの設定でも残ります。

[4 項目を切り替える](/syntax/playground/)と、`Cerune.toml` の設定と整形後のコードを見比べられます。まず `blocks` だけを変え、次に `conditions` だけを変えてみましょう。

## 何を変えると結果が変わるか

開発版の例で、最後の `print(count);` をスペース 4 個分だけ右に移し、`if` と同じ位置にそろえてみましょう。今度はループの中で荷物を調べるたびに表示するので、結果は `0`、`1`、`2`、`2`、`3` の 5 行です。表示する位置を元に戻してから、次を試します。

どちらのプログラムでも `grams > 500` を `grams >= 500` にすると、先頭の 500 g も数えて `4` になります。

| 確かめたいこと | 荷物の例で試すこと |
| --- | --- |
| [型](/types/overview/) | 重さを受け取る関数にどんな値を渡せるか調べる |
| [集計の方法](/paradigms/overview/) | 個数だけを数えるループと、重い荷物を新しい配列に集める方法で、[確保するメモリの量を比べる](/paradigms/compare/) |
| 構文プロファイル | [プロジェクトの表記を検査し](/syntax/projects/)、[整形前後で実行順を比べる](/syntax/formatting/) |
