---
title: 意味解析
description: 関数の呼び出しを例に、名前がどの宣言を指すかをたどり、引数の個数や型が合っているかを確かめます。
---

## 一般的なしくみ

[構文解析](/how/parsing/)で `price(4)` を関数の呼び出しとして読み取りました。どの関数を呼ぶのでしょうか。その関数に整数を一つ渡してよいのでしょうか。

[意味解析](/internals/components/#semantic-analysis)では、抽象構文木にある式や文を、宣言や型の規則と照らし合わせます。関数の呼び出しを例に、二つの作業を見てみましょう。

- [名前解決](/internals/components/#name-resolution)では、名前を使った場所から、その名前が指す宣言を探します。ある宣言の名前を使える範囲が[スコープ](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.3)です。
- [型検査](/internals/components/#type-checker)では、関数が受け取る値の型と、呼び出し側が渡す式の型を比べます。その組み合わせで呼び出せるかどうかは、言語の[型システム](/how/types/)が定めます。

ある場所で使える名前と、宣言で指定した型を表にしておくと、コンパイラは名前を手がかりに型を調べられます。この表を**記号表**と呼びます。[コーネル大学の講義資料](https://www.cs.cornell.edu/courses/cs4120/2023sp/notes/semantic/)に、スコープに応じて表の内容が変わる例があります。

[注文数を変更する例](/how/semantics/)で `cart.ceru` から `mut` を外すと、再代入の行でエラーになります。変数にもう一度代入できるかを調べるのも、意味解析の役割です。

## Cerune における意味解析

`price.ceru` を Cerune v0.13.0 で実行します。1 行目の `units` のように、関数が受け取る値に付けた名前を**仮引数**と呼びます。5 行目の `4` は、呼び出し側が渡す**実引数**です。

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

| 調べる箇所 | 宣言や型から分かること |
| --- | --- |
| 2 行目の `units` | 1 行目の仮引数 `units: i64` を指します。掛け算では個数を `i64` として使えます。 |
| 5 行目の `price(4)` | 1 行目の関数 `price` は `i64` を一つ受け取ります。実引数 `4` の型はここで `i64` と決まるので、引数の数も型も宣言に合います。 |
| 5 行目の `print` | Cerune の出力文です。`price` の宣言 `-> i64` から、表示する式の型は `i64` と分かります。 |

Cerune は[関数名を登録](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/semantic.rs#L521-L529)し、[関数ごとに仮引数を記録](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/semantic.rs#L587-L601)します。[呼び出しを調べる処理](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/semantic.rs#L2442-L2476)では、関数名から宣言を見つけ、実引数の個数と型を確かめます。こうして分かった名前の参照先や式の型は、次に中間表現を作るときに使います。

## 名前と型に関するエラー

元のプログラムの 5 行目だけを次のように変えて、`cerune run price.ceru` を実行します。どちらの診断も `5:13`、つまり実引数の先頭を指します。

| 変更後の 5 行目 | 診断の読み方 |
| --- | --- |
| `print(price(units));` | `unknown binding` は、ここで使える `units` の宣言が見つからないという意味です。仮引数のスコープは `price` の本体です。 |
| `print(price(true));` | `expects i64, found bool` は、仮引数の型が `i64` で、渡した `true` の型が `bool` だと示しています。 |

一つ目の例で、`print(price(units));` の直前に `units: i64 = 4;` を追加してみましょう。呼び出し側の `units` は新しい宣言を指し、2 行目の `units` は引き続き仮引数を指します。呼び出すと値の `4` が渡り、再び `14` と表示されます。

元のプログラムに戻したら、[中間表現](/how/ir/)で、仮引数 `units` とその型 `i64` が掛け算の中にどう記録されるかを確かめましょう。
