---
title: 中間表現
description: 料金の式が命令になる過程を追い、掛け算の結果を使う命令と元の式の位置を読み取ります。
---

## 一般的なしくみ

[意味解析](/how/meaning/)で `units` がどの仮引数を指すか分かりました。次に `2 + units * 3` を計算するには、掛け算の結果を足し算に渡す必要があります。コンパイラはこの関係をどう記録するのでしょうか。

コンパイラがプログラムを調べたり書き換えたりするために使う表し方を**中間表現**（IR）と呼びます。式を木で表すと、足し算の右側に掛け算があると分かります。命令を並べて結果に名前を付けると、その値を作る命令と使う命令をたどれます。[LLVM の入門教材](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl03.html)でも、式の木から命令を作る過程を紹介しています。

こうした表現を使って値の流れを調べ、プログラムの振る舞いを保ちながら計算を書き換えるのが、コンパイラの**ミドルエンド**です。

## Cerune の料金計算と中間表現

```cerune title="price.ceru"
fn price(units: i64) -> i64 {
    return 2 + units * 3;
}

print(price(4));
```

以下のコマンドで Cerune v0.13.0 が作る中間表現を表示します。抜粋のバイト位置は、ファイルを LF 改行で保存した場合のものです。`price(4)` の場合を考えて、掛け算の答え `12` がどこに渡るかを追ってみましょう。

```sh
cerune emit-ir price.ceru
cerune emit-mir price.ceru
cerune emit-mir price.ceru --ssa
```

### HIR における式の表現

`emit-ir` は[高水準中間表現（HIR）](/internals/components/#hir)を表示します。`price` の `return` に注目してください。

```text
  #0 return #1 add.i64(#2 2i64, #3 mul.i64(#4 %units@0:i64, #5 3i64))
```

`add.i64` の左オペランドは基本料金 `2`、右オペランドは `#3 mul.i64(…)` です。`#3` は掛け算の式に付いた番号です。`%units@0:i64` からは、仮引数の名前が `units`、宣言を指す番号が `@0`、型が `i64` と分かります。Cerune は[式ごとに番号と型、ソース上の位置](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/ir/mod.rs#L356-L363)を記録します。

### MIR における値の受け渡し

`emit-mir` が表示する[中水準中間表現（MIR）](/internals/components/#mir)では、一つの式が複数の[命令](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/mir/mod.rs#L101-L118)に展開されます。`price` の冒頭で `local %0: i64` の行を探しましょう。`binding=@0 name="units"` とあるので、`%0` は仮引数 `units` の値を入れる場所です。

```text
    i0 %1 = 2 ; hir=#2 source=0 bytes=41..42
    i1 %2 = copy %0 ; hir=#4 source=0 bytes=45..50
    i2 %3 = 3 ; hir=#5 source=0 bytes=53..54
    i3 %4 = binary.Multiply %2, %3 ; hir=#3 source=0 bytes=45..54
    i4 %5 = binary.Add %1, %4 ; hir=#1 source=0 bytes=41..54
```

行頭の `i0` から `i4` は命令の番号、`%0` から `%5` は値の格納場所を示します。`price(4)` を呼ぶと、`%0` に個数 `4` が入ります。`i1` はその値を `%2` に写します。

`i3` は `%2` の個数 `4` と `%3` の単価 `3` を掛け、積の `12` を `%4` に入れます。`i4` は `%1` の基本料金 `2` と `%4` の積を足し、`%5` に合計 `14` を入れます。

`hir=#3` をたどると、先ほどの掛け算に戻れます。`bytes=45..54` は、ファイルの先頭を 0 とする UTF-8 のバイト位置です。45 から 54 の直前までが `units * 3` に当たります。

### SSA における値の定義と参照

値を作って名前を付ける箇所を**定義**、その名前で値を読む箇所を**参照**といいます。[静的単一代入形式（SSA）](https://llvm.org/docs/LangRef.html#well-formedness)では、関数内の各値に固有の名前を付け、その名前を 1 か所だけで定義します。

`--ssa` を付けると、元の MIR を収めた `original-mir` の後に [SSA](/internals/components/#ssa) への変換結果が続きます。

```text
      mir-i3 v4 = binary.Multiply v2, v3 ; hir=#3 source=0 bytes=45..54
      mir-i4 v5 = binary.Add v1, v4 ; hir=#1 source=0 bytes=41..54
```

`mir-i4` が参照する `v4` は、直前の `mir-i3` が定義した値です。式の番号 `#3`、命令の番号 `i3`、値の名前 `v4` を手がかりに、同じ掛け算を三つの表示で確認できました。

Cerune は[整数、真偽値、浮動小数点数](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/mir/ssa/mod.rs#L128-L133)を SSA の値にし、配列などは[保存場所を示すスロット](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/mir/ssa/mod.rs#L21-L32)で扱います。今回の掛け算と足し算はどちらも残っています。

次の[制御フローと SSA](/how/flow/)では、個数によって単価が変わる料金を計算します。分岐した後、掛け算にはどの値が渡るでしょうか。
