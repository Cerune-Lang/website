---
title: 配列の線形探索
description: ループ、再帰、クロージャの 3 通りで在庫を検索し、条件を調べる順番と検索を終える位置を比べます。
---

**線形探索**では、配列の要素を一つずつ順に調べます。先頭から探して最初の一致位置を求めるときは、条件を満たす要素が見つかったところで終了できます。ここでは結果を `Option<i64>` で表し、見つかったら添字を `Some` に入れ、最後まで見つからなければ `None` を返します。

同じ探索を、ループ、再帰、クロージャを渡す検索関数の 3 通りで書いてみます。棚が 5 つあり、左から順に 6 個、3 個、2 個、5 個、1 個の商品が並んでいます。在庫が基準より**少ない**最初の棚を探します。棚の番号は 0 から数えます。

[公開版の Cerune v0.13.0](/guide/getting-started/) を使います。試したいプログラムをコード欄のファイル名で保存し、そのフォルダーでコードの下にあるコマンドを実行します。どのプログラムも基準を 3、2、1 と変えながら、同じ 3 行を表示します。

```text
Some{value: 2}
Some{value: 4}
None{}
```

基準が 3 なら、棚 1 の在庫はちょうど 3 個なので通り過ぎ、2 個の棚 2 で止まります。基準が 2 なら 1 個の棚 4 です。1 個を下回る棚はないので、最後は `None{}` です。

## ループと早期リターン

手続き型の書き方では、調べる順番を `for` で指定し、検索を終える位置に `return` を書きます。配列を `borrow` で借りて、棚の番号 `i` と個数 `count` を同時に受け取ります。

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

該当する棚が見つかると `if` の中で添字を返します。最後まで進むとループの後で `None` を返します。調べた棚を記録するには、`if` の直前に `print(i);` を入れます。最初の検索で `0`、`1`、`2` と表示されます。

## 再帰の終了条件と if 式

再帰では、関数が自分自身を呼び出して処理を続けます。[`if` 式](/reference/control-flow/)は条件を上から順に調べ、最初に当てはまった分岐だけを評価します。ここではすべての要素を調べ終えた場合と、一致する要素が見つかった場合に検索を終えます。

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

`i` は次に調べる棚の番号です。`stock[i]` を読む前に `i == array_len(stock)` を確かめるので、棚をすべて調べたところで `None` を返せます。次の棚に進むときは `i + 1` を渡します。進むたびに[呼び出しが 1 段深くなる](/reference/functions/)ため、長い配列にはループや次の検索関数が適しています。

## クロージャと判定関数

**判定関数**は、受け取った値が条件に合うかを真偽値で返す関数です。[クロージャ](/reference/functions/)を使えば、基準値を保存した判定関数を作れます。標準ライブラリの `position_if` にこの関数を渡すと、各要素を先頭から調べ、最初に `true` になった添字を `Some` で返します。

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

`below(3)` は `[limit: i64]` に基準値 `3` を保存した関数を返します。この関数は個数が `6` と `3` のときに `false`、`2` のときに `true` を返すので、最初の検索結果は `Some{value: 2}` です。

### 一致する添字の選び方

`position_if` は先頭から、`rposition_if` は末尾から探します。`positions_if` は一致する添字を入力順に配列に集めます。基準が 3 なら棚 2 と棚 4 が該当します。`search.ceru` の `below(limit)` はそのままにして、呼び出す検索関数を変えてみます。

| 探す棚 | 呼び出す関数 | 最初の出力 |
| --- | --- | --- |
| 最初の 1 件 | `search::position_if` | `Some{value: 2}` |
| 最後の 1 件 | `search::rposition_if` | `Some{value: 4}` |
| 全件 | `select::positions_if` | `[2, 4]` |

全件を探すときは、最初の行を `import "std:collections::select" as select;` に変更します。[時刻表の検索](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/matching_rows.ceru)もこの方法で一致する行を集めます。

空の配列を試すには、`stock` の初期値を `array_repeat::<i64>(0, 0)` に変えます。最初や最後の 1 件を探すと `None{}`、全件を探すと `[]` になります。

## 判定の順序と回数

判定関数の中で値を表示すると、どの要素を何回調べたかが分かります。基準が 2 のときと 1 のときで、調べる棚の数は変わるでしょうか。3 つのプログラムを最初の例に戻し、それぞれの `import` の下にこの関数を追加します。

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

## 宣言の整形と型推論

`let` は宣言の先頭に付ける語で、`infer` は型を推論することを示します。`cerune fmt` の `show` はこれらの語を補い、`hide` は取り除きます。次のコマンドはどちらも `search.ceru` の整形案を端末に表示し、元のファイルを保ちます。

```sh
cerune fmt search.ceru --let show --infer show
cerune fmt search.ceru --let hide --infer hide
```

最初の結果は `let stock: infer = [6, 3, 2, 5, 1];`、次は `stock: = [6, 3, 2, 5, 1];` です。[宣言の書き方](/reference/variables/)を変えても、型は `[i64; 5]` で検索結果も同じです。

[基準を超えた測定値を探す例](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/first_alert.ceru) · [標準ライブラリの検索関数](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/standard-library.ja.md) · [値が見つからない場合の処理](/reference/results/)
