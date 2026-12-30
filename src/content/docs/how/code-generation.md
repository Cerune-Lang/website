---
title: コード生成
description: 料金を計算する x86-64 の命令を読み、引数の受け渡しと整数のオーバーフロー検査を確かめます。
---

## 一般的なしくみ

基本料金は 2、商品 1 個あたりの料金は 3 です。4 個なら合計は 14 です。[最適化と意味の保存](/how/optimization/)で扱った式 `2 + units * 3` を、CPU が実行できる形にしてみましょう。

コンパイラのうち、対象の CPU や仮想マシンに合わせて命令を生成する部分を**バックエンド**と呼びます。中間表現をもとに、プログラムを対象の命令で表す作業が[コード生成](/internals/components/#codegen)です。

どの命令を使うかを決めるのが[命令選択](https://llvm.org/docs/CodeGenerator.html)です。たとえば、`units * 3` に乗算命令を選び、積に `2` を足すために加算命令を選びます。整数が型の範囲を超えたら停止する言語では、生成するコードにその処理も必要です。

CPU の中で値を一時的に置く場所を**レジスタ**と呼びます。関数の呼び出し元と呼び出し先は、引数や戻り値をどこで受け渡すかを決めておきます。こうした取り決めは**呼び出し規約**の一部です。同じ CPU でも、対象とする OS によって使う規約が変わります。

## Cerune v0.13.0 のコード生成

元の料金計算を `price.ceru` として保存します。

```cerune title="price.ceru"
fn price(units: i64) -> i64 {
    return 2 + units * 3;
}

print(price(4));
```

[公開版のコンパイラ](/guide/getting-started/)だけで、Linux 用と Windows 用の 2 通りのアセンブリを表示できます。アセンブリは CPU の命令を人が読める記号で表したものです。

```sh
cerune emit-asm price.ceru --target x86_64-unknown-linux-gnu
cerune emit-asm price.ceru --target x86_64-pc-windows-msvc
```

### 引数の受け渡しとレジスタ

どちらの出力でも `cerune_fn_price_0:` を探します。関数の先頭で引数 `units` を受け取り、計算中に使うメモリに保存しています。

| 対象 | 引数を保存する命令 |
| --- | --- |
| Linux x86-64 | `movq %rdi, -8(%rbp)` |
| Windows x64 | `movq %rcx, -8(%rbp)` |

この表記では左が読み出し元、右が書き込み先です。呼び出し元が `4` を渡すとき、コンパイラは Linux では `%rdi`、Windows では `%rcx` を[選びます](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/codegen/x86_64/abi.rs#L24-L59)。

続く `movabsq $2, %rax` は基本料金の `2` を `%rax` に入れ、`movq %rax, -16(%rbp)` はそれをメモリに保存します。`-16(%rbp)` は、`%rbp` が持つアドレスから 16 バイト手前の位置です。

### 算術命令とオーバーフロー検査

両方の出力で、個数 `4` を `-24(%rbp)` に、単価 `3` を `-32(%rbp)` に保存した後の命令を見比べます。

```text
  movq -32(%rbp), %rax
  movq %rax, %rcx
  movq -24(%rbp), %rax
  imulq %rcx, %rax
  jno .Lcerune_fn_0_integer_ok_3
```

最初の 2 命令で単価 `3` を `%rax` に読み込み、`%rcx` に移します。Windows では、関数の入口で個数を受け取った `%rcx` を、ここで単価のために再利用します。3 命令目で個数 `4` を `%rax` に読み戻します。

`imulq` が `4 × 3` を計算して `%rax` に `12` を残します。積が `i64` に収まるので、`jno` は桁あふれ（オーバーフロー）を報告する処理を飛び越えます。

その先で積の `12` を `%rcx` に移し、保存しておいた `2` を `%rax` に読み戻します。`addq %rcx, %rax` で `2 + 12` を計算し、ここでも[オーバーフローを検査します](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/codegen/x86_64/emit.rs#L1346-L1385)。呼び出し元は戻り値の `14` を `%rax` から受け取ります。

[LIR から機械語への変換](/internals/lir-native/)では、各命令を元の式までたどれます。

次の[オブジェクトファイルとリンク](/how/linking/)では、`price` と出力に使う関数の定義がどこにあるかを調べます。
