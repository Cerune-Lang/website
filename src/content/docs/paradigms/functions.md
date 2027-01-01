---
title: 関数型プログラミングと式指向
description: 関数を値として受け渡す方法、クロージャが値を保存する時点、if 式の評価順と呼び出しの深さを学びます。
sidebar:
  label: 関数型と式指向
---

**関数型プログラミング**では、小さな計算を関数にまとめ、関数を値として受け渡しながら組み合わせます。例えば、数える条件を判定する関数を引数で受け取れば、一つのループを複数の判定に使えます。

**式指向**の書き方では、計算が返す値を次の計算に使います。Cerune の `if` 式は `bool` の条件を評価し、選んだ側だけを実行して値を返します。両方の枝が返す値の型は一致させます。判定結果をそのまま使って、合計に足す値を選べます。

## 高階関数とクロージャ

関数を引数に取る関数や、関数を返す関数を**高階関数**と呼びます。Cerune v0.13.0 では、例えば `fn(i64) -> bool` という[関数の型](/types/functions/)で、整数一つを受け取って真偽値を返す判定を指定できます。関数を受け取った側は `invoke` で呼び出します。

作成時に指定した値を保存する無名関数を**クロージャ**と呼びます。`[limit: i64]` は、その時点の `limit` の値を取り込む指定です。取り込めるのは数値、`bool`、`string` で、クロージャの中では読み取り専用です。元の変数が後で変わっても、保存した値を使えます。

v0.14.0 開発版では、クロージャも[引数を借りられます](/reference/development/#引数を借りる関数値)。例えば `fn [limit: i64](borrow grams: [i64]) -> bool` と書くと、基準値 `limit` は作成時に保存し、調べる重さの範囲 `grams` は呼び出しのたびに指定できます。関数の型は `fn(borrow [i64]) -> bool` です。

## 判定関数とループの組み合わせ

条件を調べて真偽値を返す関数は、**述語**とも呼ばれます。次の `above` は基準の重さを保存した判定関数を返します。`count` はその関数を受け取り、荷物を 1 個ずつ調べます。500 g と 550 g の二つの基準で、同じ 5 個を数えてみましょう。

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

`above(500)` が返した関数は 500 を保存しています。`invoke(test, grams)` は、ループで読み取った重さをその関数に渡します。結果が `true` なら `if` 式が 1 を、`false` なら 0 を返し、`total` に加えます。

| 判定関数 | 550 g を渡すと | 5 個について足す値 | 合計 |
| --- | --- | --- | --- |
| `above(500)` | `550 > 500` は真 | 0、1、1、0、1 | 3 |
| `above(550)` | `550 > 550` は偽 | 0、0、1、0、0 | 1 |

この判定は、同じ基準と重さなら毎回同じ値を返します。末尾に `print(invoke(above(550), 550));` を加えると、判定だけを試せます。結果は `false` です。

関数の型から分かるのは引数と戻り値の型です。例えば判定の途中で `print(grams);` を実行する関数も、同じ型で渡せます。このように戻り値のほかに生じる変化を**副作用**と呼びます。表示を伴う場合は、何回、どの順で判定するかが出力にも影響します。

## 引数の評価順と呼び出しの深さ

Cerune は[引数を左から順に一度ずつ評価](/how/evaluation/)してから関数に入ります。呼び出しの深さは、その時点で実行を終えていない関数が何段重なっているかを表します。元のコードで上限を 1 にして実行します。

```sh
cerune run style_functions.ceru --call-depth-limit 1
```

```text
cerune: call depth limit exceeded (limit 1) at 10:23
```

`above(500)` は `count` に入る前に関数を返しています。`count` が 1 段目で、10 行目の `invoke` から判定関数に入ると 2 段目になります。上限が 1 の場合は最初の荷物で止まり、上限を 2 にすると `3` と `1` が出ます。

[比較をループに直接書いた例](/paradigms/overview/)では `count_heavy` の中で比較を終えます。どちらも 500 g を超える荷物を 3 個と数えますが、直接比較する方は 1 段で計算できます。
