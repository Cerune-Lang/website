---
title: 重さで学ぶ型推論と型検査
description: はかりの読みを整数で受け取り、500 g を超えるか判定します。型の不一致と、数値の変換で実行が止まる理由を調べます。
---

500 g を超える荷物には追加の確認が必要です。はかりの表示が 550 g なら対象です。ちょうど 500 g のときはどうでしょうか。

値の型が分かると、その値をどの関数に渡せるか、どんな演算ができるかが分かります。Cerune は実行前に型を調べます。こうした言語を静的型付け言語と呼びます。

はかりは 1 g 刻みで 0〜65,535 g を返すとします。この範囲を表せる符号なし整数 `u16` を選びます。倉庫で使っている関数 `is_heavy` は重さを符号付き整数 `i64` で受け取り、判定結果を真偽値 `bool` で返します。

## はかりの読みを渡す

[公開版 Cerune v0.13.0](/guide/getting-started/) を用意します。次のコードを `types_overview.ceru` に保存し、そのフォルダーで実行します。

```cerune title="types_overview.ceru"
fn is_heavy(grams: i64) -> bool {
    return grams > 500;
}

reading: = 550u16;
heavy: = is_heavy(i64(reading));
print(heavy);
print(is_heavy(500));
```

```sh
cerune run types_overview.ceru
```

```text
true
false
```

`>` は「より大きい」を表すので、550 g は `true`、500 g は `false` です。

## 式をたどって型を確かめる

Cerune が式や周囲の宣言から型を求めることを型推論、演算や関数にその型を使えるか調べることを[型検査](/internals/components/#type-checker)と呼びます。どちらも実行前に行います。

| 式 | 型が決まる理由 |
| --- | --- |
| `550u16` | 末尾の `u16` から、`reading` の型を `u16` と推論する |
| `i64(reading)` | `i64` に[明示的に変換](/reference/numeric-conversions/)する。`u16` のどの値も `i64` に収まる |
| `is_heavy(i64(reading))` | 引数の型が `grams: i64` と一致する。`-> bool` から `heavy` の型が決まる |

6 行目を `heavy: = is_heavy(reading);` に変え、`cerune check types_overview.ceru` を実行します。`6:19` は引数 `reading` の先頭です。`expects i64, found u16` と出るのは、初期値から `reading` の型が `u16` に決まっているためです。`i64(reading)` に戻すと、値を保ったまま引数の型がそろいます。

今度は最後の行を `print(u8(reading));` に変えます。`cerune check` は通ります。実行すると、最初の `true` を表示した後、`u8(reading)` で `integer-conversion-out-of-range` と出て止まります。整数から整数への変換は書けても、`u8` の上限は 255 です。550 を残すには `u16` や `i64` を使います。

## 単位をそろえる

`i64(reading)` の値は 550 のままです。はかりがミリグラムで返すなら、読みを `i64` で受け取り、500 g に相当する 500,000 mg と比べます。単位の取り違えも型検査で見つける方法を、次の[荷札と複合型](/types/compounds/)で考えます。

[料金計算で型推論を追う](/how/types/) · [基本型の一覧](/reference/types/) · [宣言の表記を選ぶ](/syntax/overview/)
