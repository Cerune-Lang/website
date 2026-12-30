---
title: 評価順序と短絡評価
description: 掛け算が先にまとまる式でも、最初に呼ぶ関数はどれでしょうか。値と出力の両方で確かめます。
---

## 一般の仕組み

式を**評価する**とは、変数の値を読み、関数を呼び、演算を行って、式の値を求めることです。途中で画面に何かを表示することもあります。こんなとき、どの式から評価するかで出力が変わります。

[演算子の優先順位](/how/parsing/)からは、`2 + units * 3` の右側が `units * 3` だと分かります。では左の `2` を読むのは掛け算の前でしょうか、後でしょうか。ここで使う規則が**評価順序**です。たとえば [Python の言語リファレンス](https://docs.python.org/3/reference/expressions.html#evaluation-order)は式を左から右に評価する規則を定めています。使う言語でどの順序が保証されるかを確認しましょう。

## Cerune で料金を求める

```cerune title="price.ceru"
fn price(units: i64) -> i64 {
    return 2 + units * 3;
}

print(price(4));
```

Cerune v0.13.0 で `price(4)` に入ると、`units` の値は `4` です。`+` の左側を先に読んで、右側の計算が終わるまでその値を取っておきます。

| 評価する部分 | 得られた値 | 次に何をするか |
| --- | --- | --- |
| `2` | `2` | `+` の右側を評価する |
| `units`、`3` | `4`、`3` | 2 つの値を掛ける |
| `units * 3` | `12` | 取っておいた `2` を足す |
| `2 + units * 3` | `14` | 呼出し元に返し、`print` で表示する |

## 出力から順番を調べる

数字を読む瞬間が見えるよう、各値を表示してそのまま返す関数 `mark` を使います。`order.ceru` に保存し、最初に表示される数字を予想してみてください。

```cerune title="order.ceru"
fn mark(n: i64) -> i64 {
    print(n);
    return n;
}

print(mark(2) + mark(4) * mark(3));
print(false && mark(9) == 9);
```

```sh
cerune run order.ceru
cerune run-vm order.ceru
```

どちらも次の 5 行を出力します。

```text
2
4
3
14
false
```

1. 最初の 3 行は `mark` の中から出ます。`mark(2)` の後に `mark(4)` と `mark(3)` が呼ばれます。
2. 掛け算を終えてから足し算を行い、外側の `print` が `14` を表示します。
3. 次の `&&` は左の `false` だけで結果が決まり、右の `mark(9)` を飛ばします。これが**短絡評価**です。左を `true` に変えると、末尾が `9` と `true` の 2 行になります。

Cerune の IR 実行器では、[左右の式を選ぶ順番](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/ir_executor/machine.rs#L744-L754)と、[`&&` や `||` で右の式を飛ばす判断](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/ir_executor/machine.rs#L489-L509)を読めます。

[公開版 v0.13.0 の 3 通りの在庫検索](/examples/recipes/#3-通りの検索で棚を調べる順番を確かめる)でも、`mark` と同じ方法でどの棚まで調べたかが分かります。[v0.14.0 開発版の荷物の例](/reference/development/#条件に合う荷物を選ぶ)では、5 個の荷物に対して `any` と `all` がそれぞれ何回判定関数を呼ぶか予想し、`print(grams);` を加えて確かめましょう。

次は [中間表現](/how/ir/)で、料金の式がどの命令に変わるかを確かめます。
