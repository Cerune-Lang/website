---
title: 字句解析
description: Cerune の料金計算を例に、文字の並びからキーワード、名前、整数、記号を読み取る手順を追います。
---

## 一般の仕組み

`units` は 5 文字ですが、プログラムでは 1 つの名前です。**字句解析**では、ソースを先頭から読み、名前や数、記号を見つけて種類を付けます。こうして読み取った 1 個ずつのまとまりを**トークン**と呼びます。

たとえば `units*3` を読むとき、`*` が現れたところで名前が終わります。続く `*` は演算子、`3` は整数です。[LLVM の入門教材](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl01.html)でも、名前に使える文字を順に読み、キーワードかどうかを調べる方法を紹介しています。

## Cerune で 2 行目を読む

基本料金が 2、1 個あたりの料金が 3 です。次のプログラムを `price.ceru` に保存し、Cerune v0.13.0 で 4 個分の料金を求めます。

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

次の表は、2 行目のトークンを説明用に抜き出したものです。左端を 1 列目として、行頭の空白 4 個も数えます。

| 先頭の列 | 文字 | 読み取った種類 |
| ---: | --- | --- |
| 5 | `return` | キーワード |
| 12 | `2` | 整数 |
| 14 | `+` | 加算の記号 |
| 16 | `units` | 名前（識別子） |
| 22 | `*` | 乗算の記号 |
| 24 | `3` | 整数 |
| 25 | `;` | 文の終わりを示す記号 |

Cerune の [`Token`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/lexer.rs#L79-L83) は種類と元の文字の位置を記録します。[字句解析の処理](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/lexer.rs#L416-L449)は `return` と `units` のどちらも単語の終わりまで読みます。キーワードに一致する `return` には `Return`、名前の `units` には `Identifier` という種類が付きます。

## 空白と記号を変えて試す

2 行目だけを書き換え、保存してから同じコマンドを実行します。どちらも行頭の空白は 4 個のままです。

| 変更後の 2 行目 | 確認できること |
| --- | --- |
| `return 2+units*3;` | 表の 7 個のトークンが同じ順に並び、出力は `14` です。 |
| `return 2 + units @ 3;` | `unexpected character '@'` と表示されます。`2:22` は 2 行 22 列目の `@` を指します。 |

最初の変更では、[空白を読み飛ばす](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/lexer.rs#L132-L150)と元と同じ数や記号が残ります。次の変更では、[字句解析が `@` を読んだ位置](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/lexer.rs#L452-L465)でエラーを報告します。

2 行目を元に戻したら、次は[構文解析](/how/parsing/)で `+` と `*` が式のどの部分を結び付けるかを見てみましょう。
