---
title: 構文解析
description: Cerune の料金計算で、足し算と掛け算の優先順位を木の図で確かめ、括弧を付けて結果を比べます。
---

## 一般の仕組み

[字句解析](/how/lexing/)で `2`、`+`、`units`、`*`、`3` という 5 個のトークンを読み取りました。`+` の右側にあるのは `units` だけでしょうか。それとも `units * 3` 全体でしょうか。

**構文解析**では、言語の文法に従ってトークンの並びを式や文にまとめます。演算子が続くとき、どの部分を先にひとまとまりにするかを決める規則の一つが**優先順位**です。式のまとまりを木の形で表したものを[抽象構文木（AST）](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl02.html)と呼びます。

## Cerune で料金の式を読む

`price.ceru` を Cerune v0.13.0 で実行します。基本料金が 2、1 個あたりの料金が 3 で、個数 `units` に 4 を渡します。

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

次の図は、2 行目の `return` に続く式だけを説明用に抜き出したものです。演算子から伸びる 2 本の枝は、上が左の式、下が右の式です。

```text
+
├── 2
└── *
    ├── units
    └── 3
```

Cerune では `*` が `+` より優先されます。図の一番上の `+` は、左の `2` と右の `units * 3` を結び付けます。実行時には `4 * 3` が 12 になり、基本料金 2 を足して 14 になります。

[構文解析の処理](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/parser.rs#L1738-L1795)では、`parse_additive` が `+` の右側を読むときに `parse_multiplicative` を呼びます。ここで `units * 3` が 1 つの式になります。Cerune は [`Binary`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/ast.rs#L609-L613) に演算子と左右の式を記録します。

## 括弧を付けて試す

2 行目を `return (2 + units) * 3;` に書き換えて保存し、`cerune run price.ceru` をもう一度実行します。

`(2 + units)` が [括弧で囲んだ 1 つの式](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/parser.rs#L1978-L1987)になるので、今度は木の一番上が `*` になります。`2 + 4` の結果 6 に 3 を掛け、出力は `18` になります。

さらに 2 行目を `return 2 + * 3;` に変えます。行頭の空白 4 個を残すと、診断の `2:16` は `*` の位置です。`expected expression, found Star` は、`+` の右に式が必要なところへ、掛け算の記号 `*` が現れたことを示します。

2 行目を元に戻し、次の[意味解析](/how/meaning/)で `units` がどこで宣言された名前かを調べましょう。
