---
title: 関数型・式指向で判定を入れ替える
description: 500 g と 550 g を基準に個数を求めます。クロージャに保存した値と if 式の結果を追い、関数の呼び出しが重なる位置を確かめます。
sidebar:
  label: 関数型・式指向
---

500 g を超える荷物は 3 個です。基準を 550 g に上げると、700 g の 1 個だけになります。どちらの集計でも[重さを順に読むループ](/paradigms/overview/)は同じです。判定だけを引数で渡せるようにしましょう。

## 基準を覚えた関数を作る

関数型プログラミングでは、関数を値として受け渡し、小さな計算を組み合わせます。次の Cerune v0.13.0 の例では、`above` が判定関数を返し、`count` がその関数を使って数えます。このように関数を返したり、引数に取ったりする関数を高階関数と呼びます。

```cerune title="style_functions.ceru"
fn above(limit: i64) -> fn(i64) -> bool {
    return fn [limit: i64](grams: i64) -> bool {
        return grams > limit;
    };
}

fn count(borrow weights: [i64], test: fn(i64) -> bool) -> i64 {
    mut total: i64 = 0;
    for (grams: i64 in borrow weights) {
        add: i64 = if invoke(test, grams) { 1 } else { 0 };
        total = total + add;
    }
    return total;
}

weights: = [500, 550, 700, 480, 550];
print(count(borrow weights, above(500)));
print(count(borrow weights, above(550)));
```

```sh
cerune run style_functions.ceru
```

```text
3
1
```

`above(500)` を呼ぶと、`[limit: i64]` の指定で 500 を保存した関数ができます。作成時の値を覚えた関数をクロージャと呼びます。[`fn(i64) -> bool`](/types/functions/) は、整数を一つ受け取り、真か偽を返す関数の型です。

## if 式で足す値を選ぶ

式指向の書き方では、条件分岐の結果を次の計算に使います。`invoke(test, grams)` が判定関数を呼び、[`if` 式](/reference/control-flow/)が選んだ側の値が `add` に入ります。

| 判定関数 | 550 g を渡すと | 5 個について足す値 | 合計 |
| --- | --- | --- | --- |
| `above(500)` | `550 > 500` は真 | 0、1、1、0、1 | 3 |
| `above(550)` | `550 > 550` は偽 | 0、0、1、0、0 | 1 |

同じ重さと基準を渡すと、この判定は毎回同じ値を返します。個数を更新するのは `count` のループです。判定だけを試すには、末尾に `print(invoke(above(550), 550));` を加えます。結果は `false` です。

## 関数の呼び出しが何段重なるか

最初のコードに戻し、[呼び出しの深さ](/reference/functions/)を 1 に制限して実行します。

```sh
cerune run style_functions.ceru --call-depth-limit 1
```

```text
cerune: call depth limit exceeded (limit 1) at 10:23
```

`above(500)` は `count` に入る前に関数を返しています。10 行目の `invoke` は `count` の実行中に判定関数を呼びます。ここで 2 段目が必要になり、最初の荷物で止まります。上限を `2` に変えると、5 個ずつ 2 回調べて `3` と `1` が出ます。

[判定を直接書いた例](/paradigms/overview/)では、上限が 1 でも `count_heavy` の中で比較を終えて `3` が出ます。[引数の評価順](/how/evaluation/)と[呼び出しの実行記録](/how/observation/)を読むと、どの関数が先に戻るかを追えます。
