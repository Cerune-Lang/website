---
title: 構文解析
description: 掛け算と足し算を含む式を木の図で読み、括弧が計算結果に与える影響と、式の一部が欠けたときの診断を確かめます。
---

## 一般的なしくみ

[字句解析](/how/lexing/)で読み取った `2`、`+`、`units`、`*`、`3` を順に見てみましょう。`+` の右側にあるのは `units` だけでしょうか。それとも `units * 3` 全体でしょうか。

[構文解析](/internals/components/#parser)では、トークンの並びを言語の文法に従って式や文にまとめます。どの演算子がどの式を結び付けるかを決める手がかりの一つが、演算子の**優先順位**です。

式の中に別の式が入っている様子は、木の図で表せます。たとえば `+` から左の式と右の式へ 2 本の枝を伸ばします。コンパイラが式や文のこうした関係を記録した木を[抽象構文木（AST）](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl02.html)と呼びます。

## Cerune における構文解析

基本料金が 2、1 個あたりの料金が 3 です。`price.ceru` の 5 行目で、個数 `units` に 4 を渡します。Cerune v0.13.0 で実行してみましょう。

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

次の図は、2 行目の `return` に続く式だけを説明用に抜き出したものです。各演算子から伸びる枝のうち、上の枝が左の式、下の枝が右の式を指します。

```text
+
├── 2
└── *
    ├── units
    └── 3
```

Cerune では `*` が `+` より優先されます。木の一番上の `+` が結ぶのは、左の `2` と右の `units * 3` です。実行すると `4 * 3` が 12 になり、基本料金の 2 を足して 14 になります。

[構文解析器のコード](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/parser.rs#L1738-L1795)では、足し算を読む関数 `parse_additive` が `+` の右側を読むために `parse_multiplicative` を呼びます。この関数が `units * 3` を一つの式にまとめます。演算子と左右の式を記録するのが [`Binary`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/ast.rs#L609-L613) です。

この木を次の意味解析に渡します。たとえば `*` の左の枝をたどれば、宣言と型を調べる名前が `units` だと分かります。

## 括弧の効果と構文エラー

2 行目を `return (2 + units) * 3;` に書き換えて保存し、`cerune run price.ceru` をもう一度実行します。

[括弧で囲んだ足し算](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/parser.rs#L1978-L1987)が一つの式になると、木の一番上は `*` になります。左の枝は `2 + units`、右の枝は `3` です。`2 + 4` で求めた 6 に 3 を掛けるので、出力は `18` に変わります。

次に、行頭の空白 4 個を残して 2 行目を `return 2 + * 3;` に変えます。`expected expression, found Star` の `Star` は、`2:16` にある `*` です。字句解析では `*` を掛け算の記号として読み取れました。構文解析では `+` の直後に式の始まりが必要です。この例では掛け算の左側の値が抜けています。

`+` と `*` の間に `units` を戻したら、次の[意味解析](/how/meaning/)で、その名前がどの宣言を指すかを調べましょう。
