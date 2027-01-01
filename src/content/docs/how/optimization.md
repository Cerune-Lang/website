---
title: 最適化と意味の保存
description: 定数畳み込みで計算を減らすしくみを学び、最適化の前後で分岐ごとの出力やエラーの発生条件を比べます。
---

## 一般的なしくみ

コンパイラの[最適化](/internals/components/#optimization)とは、言語が定める振る舞いを保ちながら、実行時間やメモリの使用量などを減らすためにプログラムを書き換えることです。式の値がコンパイル時に決まるとき、あらかじめ計算して式をその値に置き換える手法を**定数畳み込み**と呼びます。[LLVM の入門教材](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl04.html#trivial-constant-folding)でも、この手法を紹介しています。

例えば、材料費 1 と加工費 2 を足して単価を求める場合、注文の個数が変わっても `1 + 2` は `3` に置き換えられます。

では、[前節の分岐](/how/flow/)で、割引する場合だけ手数料を計算するとしたらどうでしょうか。その計算がエラーで止まる可能性があるなら、判定より先に移すと、通常料金の注文まで止まるおそれがあります。どの経路で何を表示し、どこで止まるかも、意味の保存を確かめる手がかりです。

## Cerune の SSA と定数畳み込み

割引を加える前の [`price.ceru`](/how/ir/) に戻り、単価 `3` を `(1 + 2)` と書いて `fold.ceru` に保存します。以下は Cerune v0.13.0、LF 改行での例です。

```cerune title="fold.ceru"
fn price(units: i64) -> i64 {
    return 2 + units * (1 + 2);
}

print(price(4));
```

コンパイラが命令を調べたり書き換えたりする処理の単位を**パス**といいます。最初のコマンドで SSA への変換結果を表示し、次のコマンドで定数畳み込みのパスを追加します。

```sh
cerune emit-mir fold.ceru --ssa
cerune emit-mir fold.ceru --ssa --pass ssa-const-fold-v1
```

両方の出力で `ssa` の中の `mir-i4` を探します。変換前は `v3` の材料費 1 と `v4` の加工費 2 を足しています。

```text
      mir-i4 v5 = binary.Add v3, v4 ; hir=#5 source=0 bytes=53..60
```

定数畳み込みを適用すると、同じ `v5` に単価 3 が直接入ります。

```text
      mir-i4 v5 = 3 ; hir=#5 source=0 bytes=53..60
```

元の式を指す `hir=#5` と `bytes=53..60` は共通です。両方の出力の先頭にある `original-mir` でも、書き換える前の命令を読めます。

このパスは[基本ブロックごとに定数を記録](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/mir/ssa/fold.rs#L114-L183)し、二つの入力が分かる演算を調べます。次の `mir-i5` で単価に掛ける `units` は、関数が呼び出し側から受け取る値です。このブロックの中では個数が決まらないため、`binary.Multiply` は残ります。

## 出力と停止位置の照合

```sh
cerune run-mir fold.ceru --ssa
cerune run-mir fold.ceru --ssa --pass ssa-const-fold-v1
```

どちらも `14` を表示します。今度は `fold.ceru` の `(1 + 2)` を `(1 / 0)` に変え、`fail.ceru` という名前で保存します。

```cerune title="fail.ceru"
fn price(units: i64) -> i64 {
    return 2 + units * (1 / 0);
}

print(price(4));
```

```sh
cerune run-mir fail.ceru --ssa --diagnostic-format runtime-v1
cerune run-mir fail.ceru --ssa --pass ssa-const-fold-v1 --diagnostic-format runtime-v1
```

両方とも `print` が値を受け取る前に停止し、標準エラーに次の 1 行が出ます。

```text
cerune: runtime-v1 code=division-by-zero node=5 bytes=53..60
```

`node=5` は式の番号、`bytes=53..60` は `(1 / 0)` の位置です。

`cerune emit-mir fail.ceru --ssa --pass ssa-const-fold-v1` を実行し、`ssa` の中で `binary.Divide` を探しましょう。割り算はこのパスの[対象となる演算](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/mir/ssa/fold.rs#L208-L222)に含まれないので、割る数を 1 に変えた場合も命令が残ります。

対象に含まれる足し算でも、計算を先送りする場合があります。`fail.ceru` の `(1 / 0)` を `(9223372036854775807 + 1)` にすると、`i64` の最大値を超えます。この場合、パスは[桁あふれを起こす命令を残し](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/mir/ssa/fold.rs#L158-L166)、実行時にその式で止まります。先ほどの二つの `run-mir` コマンドで、どちらも `code=integer-overflow node=5 bytes=53..78` と確認できます。

## 分岐とエラーの発生条件

`fail.ceru` の関数本体を次の 4 行に置き換えます。同じ二つの `run-mir` コマンドを実行し、最後の行の呼び出しを `price(4)` から `price(0)` に変えてもう一度実行します。

```cerune
    if units == 0 {
        return 1 / 0;
    }
    return 2 + units * 3;
```

| 呼び出し | 通る経路 | どちらの実行でも確認できる結果 |
| --- | --- | --- |
| `price(4)` | 条件が偽で、最後の `return` に進む | `14` を表示する |
| `price(0)` | 条件が真で、`if` の中の割り算に進む | `code=division-by-zero node=5 bytes=65..70` で止まる |

割り算を含む命令は両方の入力で同じです。停止するのは、その命令を通る `price(0)` のときです。今回の比較では、どの計算が減り、出力と停止位置が保たれるかを確認しました。速さを調べるときは、入力と実行条件をそろえます。[在庫集計の計測例](/paradigms/overview/#コンパイル時間と実行時間)では、最適化で減った命令の数に加えて、実行前の検査にかかる時間も調べます。

次の[コード生成](/how/code-generation/)では、元の `price.ceru` から二つの環境向けにアセンブリを出力して比べます。
