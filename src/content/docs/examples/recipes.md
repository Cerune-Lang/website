---
title: 在庫検索を3通りに書く
description: 同じ在庫から補充が必要な棚を探し、ループ、再帰と if 式、クロージャを渡す検索を比べます。
---

棚が5つあり、左から順に 6 個、3 個、2 個、5 個、1 個の商品が並んでいます。在庫が基準より**少ない**最初の棚を探します。棚の番号は 0 から数えます。

[公開版の Cerune v0.13.0](/guide/getting-started/) を使います。試したいプログラムをコード欄のファイル名で保存し、そのフォルダーでコードの下にあるコマンドを実行します。どのプログラムも基準を 3、2、1 と変えながら、同じ3行を表示します。

```text
Some{value: 2}
Some{value: 4}
None{}
```

基準が 3 なら、棚 1 の在庫はちょうど 3 個なので通り過ぎ、2 個の棚 2 で止まります。基準が 2 なら 1 個の棚 4 です。1 個を下回る棚はないので、最後は `None{}` です。

## ループで順に調べる

手続き型の書き方では、どの棚から調べ、どの時点で検索を終えるかを順に書きます。

```cerune title="loop.ceru"
import "std:option" as opt;

fn first_low(borrow stock: [i64], limit: i64) -> opt::Option<i64> {
    for (i:, count: in borrow stock) {
        if count < limit {
            return opt::Option::<i64>::Some { value: i };
        }
    }
    return opt::Option::<i64>::None {};
}

stock: = [6, 3, 2, 5, 1];
for (limit: in [3, 2, 1]) {
    print(first_low(borrow stock, limit));
}
```

```sh
cerune run loop.ceru
```

`for` で棚の番号 `i` と個数 `count` を同時に受け取ります。該当する棚が見つかると `return` で検索を終えます。例えば調べた棚を記録するなら、`if` の直前に `print(i);` を入れると、最初の検索で `0`、`1`、`2` と表示されます。

## 再帰と if 式で次の棚を選ぶ

一度の呼び出しで棚を1つ調べます。次の棚に進むときは、棚の番号に 1 を足して同じ関数を呼びます。

```cerune title="recursive.ceru"
import "std:option" as opt;

fn find(borrow stock: [i64], limit: i64, i: i64) -> opt::Option<i64> {
    return if i == array_len(stock) {
        opt::Option::<i64>::None {}
    } else if stock[i] < limit {
        opt::Option::<i64>::Some { value: i }
    } else {
        find(borrow stock, limit, i + 1)
    };
}

stock: = [6, 3, 2, 5, 1];
for (limit: in [3, 2, 1]) {
    print(find(borrow stock, limit, 0));
}
```

```sh
cerune run recursive.ceru
```

`i` は次に調べる棚の番号です。[`if` 式](/reference/control-flow/) は上から順に条件を調べ、最初に当てはまる枝の値を返します。`i` が配列の長さに達したら `None` になるので、最後の棚の次を読まずに済みます。次の棚に進むたびに[呼出しが1段深くなる](/reference/functions/)ため、長い配列にはループや次の検索関数が適しています。

## クロージャで検索条件を渡す

関数型プログラミングでよく使う方法として、検索条件を関数にして渡せます。棚を順に調べる処理は標準ライブラリの `position_if` が担当します。

```cerune title="search.ceru"
import "std:collections::search" as search;

fn below(limit: i64) -> fn(i64) -> bool {
    return fn [limit: i64](count: i64) -> bool {
        return count < limit;
    };
}

stock: = [6, 3, 2, 5, 1];
for (limit: in [3, 2, 1]) {
    print(search::position_if(borrow stock, below(limit)));
}
```

```sh
cerune run search.ceru
```

[クロージャ](/reference/functions/) は作成時に `[limit: i64]` で基準を保存します。`below(3)` が返す関数に `2` を渡すと `true` です。`position_if` はこの関数を先頭から順に呼び、最初に `true` になった添字を `Some` で返します。

### 最初の1件、最後の1件、全件を選ぶ

基準が 3 なら棚 2 と棚 4 が該当します。`search.ceru` で `below(limit)` が返す判定関数をそのまま使い、呼び出す検索関数を変えてみます。

| 探す棚 | 呼び出す関数 | 最初の出力 |
| --- | --- | --- |
| 最初の1件 | `search::position_if` | `Some{value: 2}` |
| 最後の1件 | `search::rposition_if` | `Some{value: 4}` |
| 全件 | `select::positions_if` | `[2, 4]` |

全件を探すときは、最初の行を `import "std:collections::select" as select;` に変更します。[時刻表の検索](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/matching_rows.ceru)もこの方法で一致する行を集めます。

3つのプログラムで `stock` の初期値を `array_repeat::<i64>(0, 0)` に変えると、棚が1つもない場合を試せます。最初の1件を探す場合は `None{}`、全件を探す場合は `[]` になります。

## 3 通りの検索で棚を調べる順番を確かめる

基準が 2 のときと 1 のとき、調べる棚の数は変わるでしょうか。3 つのプログラムを最初の例に戻し、それぞれの `import` の下にこの関数を追加します。

```cerune
fn needs_stock(count: i64, limit: i64) -> bool {
    print(count);
    return count < limit;
}
```

追加した関数の下にある判定式を表のとおりに書き換え、各プログラムをもう一度実行します。

| ファイル | 元の判定式 | 書き換え後 |
| --- | --- | --- |
| `loop.ceru` と `search.ceru` | `count < limit` | `needs_stock(count, limit)` |
| `recursive.ceru` | `stock[i] < limit` | `needs_stock(stock[i], limit)` |

どのプログラムも、判定に使った在庫数を 1 行ずつ表示します。基準が 3 なら `6`、`3`、`2` で止まります。基準が 2 と 1 のときは、どちらも `6`、`3`、`2`、`5`、`1` と最後まで進みます。最後の 1 個が基準の 2 を下回るので、結果は `Some{value: 4}` です。基準が 1 なら同数なので `None{}` です。

## let と infer の有無を比べる

同じ `search.ceru` を使って、宣言の書き方をプレビューできます。どちらのコマンドも結果を端末に表示し、元のファイルを保ちます。

```sh
cerune fmt search.ceru --let show --infer show
cerune fmt search.ceru --let hide --infer hide
```

最初の結果は `let stock: infer = [6, 3, 2, 5, 1];`、次は `stock: = [6, 3, 2, 5, 1];` です。[宣言の書き方](/reference/variables/)を変えても、型は `[i64; 5]` で検索結果も同じです。

[基準を超えた測定値を探す例](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/first_alert.ceru) · [標準ライブラリの検索関数](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/standard-library.ja.md) · [値が見つからない場合の処理](/reference/results/)
