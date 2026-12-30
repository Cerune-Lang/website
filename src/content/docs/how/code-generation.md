---
title: コード生成
description: 料金を求める式から x86-64 の命令を選び、引数の渡し方を比べ、実行ファイルを作るまでを追います。
---

## 一般の仕組み

基本料金が 2、1 個あたりの料金が 3 です。4 個なら合計は 14 です。この計算を CPU に実行させるには、どの命令をどんな順に並べるのでしょうか。

中間表現にある計算を、対象の CPU や仮想マシンが実行できる命令に変換するのが**コード生成**です。その中で、計算に使う命令を決める作業を[命令選択](https://llvm.org/docs/CodeGenerator.html)と呼びます。例えば `units * 3` の積を求め、その値に `2` を足します。桁あふれで停止する言語なら、計算結果が型の範囲に収まるかも調べます。

CPU の中で値を一時的に置く場所を**レジスタ**と呼びます。関数の呼び出し元と呼び出し先は、引数や戻り値をどこで受け渡すかを決めておきます。こうした取り決めは**呼び出し規約**の一部です。同じ CPU でも、対象とする OS によって使う規約が変わります。

機械語を収めた**オブジェクトファイル**には、ほかのファイルで定義された関数の名前も記録できます。[リンカー](https://sourceware.org/binutils/docs/ld/Overview.html)は、その名前を手掛かりに呼び出し先を探し、アドレスを調整して実行ファイルを作ります。

## Cerune v0.13.0 のコード生成

次の例を `price.ceru` として保存します。

```cerune title="price.ceru"
fn price(units: i64) -> i64 {
    return 2 + units * 3;
}

print(price(4));
```

[公開版のコンパイラ](/guide/getting-started/)だけで、Linux 用と Windows 用の 2 通りのアセンブリを表示できます。アセンブリは、CPU の命令を人が読める記号で表したものです。

```sh
cerune emit-asm price.ceru --target x86_64-unknown-linux-gnu
cerune emit-asm price.ceru --target x86_64-pc-windows-msvc
```

### 引数をどこから読むか

どちらの出力でも `cerune_fn_price_0:` を探します。関数の先頭で引数 `units` を受け取り、計算中に使うメモリに保存しています。

| 対象 | 引数を保存する命令 | オブジェクト形式 |
| --- | --- | --- |
| Linux x86-64 | `movq %rdi, -8(%rbp)` | ELF64 |
| Windows x64 | `movq %rcx, -8(%rbp)` | COFF |

この表記では左が読み出し元、右が書き込み先です。コンパイラは `4` を渡すために、Linux では `%rdi`、Windows では `%rcx` を[選びます](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/codegen/x86_64/abi.rs#L24-L59)。

### 掛け算の次に何をするか

関数の中を少し下へ進むと、両方の出力に次の 2 行があります。

```text
  imulq %rcx, %rax
  jno .Lcerune_fn_0_integer_ok_3
```

`imulq` が `4 × 3` を計算して `%rax` に `12` を残します。積が `i64` に収まるので、`jno` は桁あふれを報告する処理を飛び越えます。その先で `2` を読み直し、`addq %rcx, %rax` で `2 + 12` を計算します。[算術命令と桁あふれ検査の生成](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/codegen/x86_64/emit.rs#L1346-L1385)

### Windows x64 でリンクする

`build native` は[同じ命令列からオブジェクトを作り](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/codegen/x86_64/program.rs#L50-L55)、[指定した Clang を通してリンク](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/native_build/link.rs#L22-L52)します。次は PowerShell の例です。Clang、MSVC のビルドツール、Windows SDK を用意し、Clang のパスを手元のものに替えてください。出力先は新しいフォルダー名にします。

```powershell
cerune build native price.ceru --target x86_64-pc-windows-msvc --linker "C:/Program Files/LLVM/bin/clang.exe" -o price-build
```

`price-build` に、[リンク前の `program.o`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/native_build/generate.rs#L53) と実行ファイル `program.exe` ができます。[LIR から機械語への変換](/internals/lir-native/)では、各命令を元の式までたどれます。

次は[実行方式](/how/execution/)で、同じ計算を実行ファイルと仮想マシンで比べます。
