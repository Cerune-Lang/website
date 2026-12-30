---
title: 意味解析
description: 関数の呼び出しと引数の名前をたどり、スコープによって参照できる宣言がどう変わるかを確かめます。
---

## 一般の仕組み

[構文解析](/how/parsing/)で `price(4)` を関数の呼び出しとして読み取りました。では、どこに書いた `price` を呼び、引数をいくつ渡せるでしょうか。コンパイラが宣言と照らし合わせてこうした点を調べる作業が**意味解析**の一部です。

名前を使った場所から、その名前が指す宣言を特定することを**名前解決**といいます。ある宣言の名前を使える範囲が[スコープ](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.3)です。たとえば関数が受け取る値に付けた名前を**仮引数**と呼びます。

コンパイラは、どの名前をどこで使えるか、宣言した型は何かを表に記録できます。この表を**記号表**と呼びます。[コーネル大学の講義資料でスコープと記号表の例を読む](https://www.cs.cornell.edu/courses/cs4120/2023sp/notes/semantic/)

## Cerune で名前の参照先をたどる

`price.ceru` を Cerune v0.13.0 で実行します。

```cerune title="price.ceru"
fn price(units: i64) -> i64 {
    return 2 + units * 3;
}

print(price(4));
```

```sh
cerune run price.ceru
```

```text
14
```

料金を計算するプログラムで、`units`、`price`、`print` がそれぞれ何を指すかを調べます。

| 使った場所 | 参照先と役割 |
| --- | --- |
| 2 行目の `units` | 1 行目の仮引数 `units: i64`。関数の中で個数を表す |
| 5 行目の `price` | 1 行目の関数 `fn price`。仮引数は 1 つで、呼び出し側は `4` を 1 つ渡す |
| 5 行目の `print` | Cerune の出力文。括弧内の `price(4)` が返した値を表示する |

Cerune は[関数名を登録](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/semantic.rs#L521-L529)し、[関数ごとに仮引数を記録](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/semantic.rs#L587-L601)します。[呼び出しを調べる処理](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/semantic.rs#L2442-L2476)では関数名から宣言を見つけ、引数の個数と型を確かめます。

## 呼び出し側で同じ名前を使ってみる

1. 5 行目を `print(price(units));` に書き換え、もう一度実行します。`unknown binding` は、`5:13` の位置で `units` が指す宣言を見つけられなかったという意味です。仮引数 `units` を使えるのは `price` の本体の中です。
2. その行の直前に `units: i64 = 4;` を追加します。呼び出し側の `units` はこの新しい宣言を指し、2 行目の `units` は引き続き仮引数を指します。値の `4` が渡り、再び `14` と表示されます。

元のプログラムに戻し、次の[型システム](/how/types/)で、`units * 3` の型がどう決まるかを調べます。
