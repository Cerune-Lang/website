---
title: 中間表現
description: 式を表す木と命令列を見比べ、同じ掛け算をソースの位置までたどります。
---

## 一般の仕組み

`units * 3` を読む人には、掛け算を囲む式が見えると便利です。実行する側には、どの値を読み、結果をどこへ渡すのかが分かると便利です。

コンパイラがプログラムを調べたり書き換えたりするために使う表し方を**中間表現**（IR）と呼びます。一つのコンパイラが用途に応じていくつかの表し方を使うこともあります。例えば [LLVM の入門教材](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl03.html)では、式の木から LLVM IR の命令を作ります。

## Cerune の同じ掛け算を 3 か所で探す

```cerune title="price.ceru"
fn price(units: i64) -> i64 {
    return 2 + units * 3;
}

print(price(4));
```

次のコマンドは Cerune v0.13.0 が作る中間表現を表示します。`14` が出力されるのは、後で `run` などを使って実行したときです。以下の行は LF 改行で保存した場合の抜粋です。

```sh
cerune emit-ir price.ceru
cerune emit-mir price.ceru
cerune emit-mir price.ceru --ssa
```

### 1. 式の中の位置を読む

`emit-ir` が表示する高水準の中間表現（HIR）です。

```text
  #0 return #1 add.i64(#2 2i64, #3 mul.i64(#4 %units@0:i64, #5 3i64))
```

`add.i64` の右側の引数が `#3 mul.i64(…)` です。`#3` は今回のコンパイルで掛け算の式に付いた番号です。`i64` から、どの型で掛けるかも分かります。

### 2. 結果の行き先を読む

`emit-mir` は実行する順に命令を並べ、分岐や合流の場所で区切って表示します。`price` の中で次の 2 行を探します。

```text
    i3 %4 = binary.Multiply %2, %3 ; hir=#3 source=0 bytes=45..54
    i4 %5 = binary.Add %1, %4 ; hir=#1 source=0 bytes=41..54
```

`i3` の掛け算が一時変数 `%4` に結果を入れ、`i4` の足し算がそれを読みます。`hir=#3` を手がかりに、先ほどの式に戻れます。`45..54` はファイルの先頭を 0 として数えた UTF-8 のバイト位置で、45 から 54 の直前までが `units * 3` です。

### 3. 値を定義した命令を読む

`--ssa` を付けると、元の `original-mir` の後に `ssa` が続きます。[静的単一代入形式（SSA）](https://llvm.org/docs/LangRef.html#well-formedness)では、値に付けた名前から定義箇所を一つに決められます。

```text
      mir-i3 v4 = binary.Multiply v2, v3 ; hir=#3 source=0 bytes=45..54
      mir-i4 v5 = binary.Add v1, v4 ; hir=#1 source=0 bytes=41..54
```

足し算が読む `v4` から、すぐ上の掛け算に戻れます。Cerune の `--ssa` は対応する値をこの形に変換し、記憶場所として扱う必要がある変数は残します。この時点で足し算と掛け算は両方残っています。

実装は [HIR の文](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/ir/mod.rs#L234)、[MIR の命令](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/mir/mod.rs#L108)、[SSA の値](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/mir/ssa/mod.rs#L21)から読めます。[最適化](/how/optimization/)では、計算を一つ減らせる例を試します。
