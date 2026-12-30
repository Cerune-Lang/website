---
title: 最適化と意味の保存
description: 定数の計算を減らせる場合と、割り算の停止位置を保つ場合を、最適化の前後で比べます。
---

## 一般の仕組み

料金計算で単価を「材料費 1 と加工費 2 の合計」と書いたとします。個数は毎回変わっても、`1 + 2` の答えはいつも `3` です。コンパイラがこうした式をあらかじめ計算して結果の値で置き換えることを**定数畳み込み**と呼びます。[LLVM の入門教材](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl04.html#trivial-constant-folding)にも同じ発想が登場します。

最適化を考えるときは、計算を減らした後も言語が約束する振る舞いが保たれるかを調べます。料金を表示するプログラムなら、表示する値、表示する順序、途中でエラーが起きたときの振る舞いが手がかりになります。

## Cerune で変わった 1 行を読む

前章の単価 `3` を `(1 + 2)` と書いて `fold.ceru` に保存します。以下は Cerune v0.13.0、LF 改行での例です。

```cerune title="fold.ceru"
fn price(units: i64) -> i64 {
    return 2 + units * (1 + 2);
}

print(price(4));
```

```sh
cerune emit-mir fold.ceru --ssa
cerune emit-mir fold.ceru --ssa --pass ssa-const-fold-v1
```

両方の出力で `ssa` の中の `mir-i4` を探してください。1 回目は次の命令です。

```text
      mir-i4 v5 = binary.Add v3, v4 ; hir=#5 source=0 bytes=53..60
```

2 回目では、`--pass` で指定した変換が定数を求めています。

```text
      mir-i4 v5 = 3 ; hir=#5 source=0 bytes=53..60
```

`v5` に入る値は同じです。`hir=#5` と `bytes=53..60` も残り、元の式を探せます。どちらの出力にも、先頭の `original-mir` に変換前の命令があります。

## 出力と停止位置を照合する

```sh
cerune run-mir fold.ceru --ssa
cerune run-mir fold.ceru --ssa --pass ssa-const-fold-v1
```

どちらも `14` を表示します。今度は `(1 + 2)` を `(1 / 0)` に変えます。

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

[この変換の実装](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/mir/ssa/fold.rs#L114-L183)は、評価すると停止する算術演算を命令として残します。その行を実行したときに初めて停止するので、分岐でその行を通らない場合も正しく扱えます。

確かめるには、`fail.ceru` の関数本体を次の 4 行に置き換え、同じ 2 つのコマンドを実行します。

```cerune
    if units == 0 {
        return 1 / 0;
    }
    return 2 + units * 3;
```

`price(4)` なら両方とも `14` を表示します。`price(0)` に変えると、どちらも今度は分岐の中で停止します。

今回の比較で分かるのは命令と結果の変化です。速さを知るには、同じ入力と実行条件で処理時間を測ります。

次は [コード生成](/how/code-generation/)で、元の `price.ceru` から 2 つの環境向けにアセンブリを出力して比べます。
