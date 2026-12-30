---
title: コンパイラ内部
description: HIR から各実行経路への変換と、命令や実行時の診断から元の式をたどる方法を説明します。
---

Cerune は一つのソースを複数の経路で実行できます。コンパイラはどの経路でも同じ規則で名前と型を解決し、式の評価順序を含む共通の中間表現 Cerune IR（HIR）を作ります。命令にはソースとの対応が残るため、変換や実行の前後で同じ式をたどれます。

[字句解析器](/internals/components/#lexer)がソースコードをトークン列に変え、[構文解析器](/internals/components/#parser)がトークンを組み合わせて[抽象構文木（AST）](/internals/components/#ast)を作ります。[意味解析](/internals/components/#semantic-analysis)で分かった名前の参照先や式の型を使って、Cerune は [HIR](/internals/components/#hir) を組み立てます。ここから先はコマンドに応じて経路が変わります。

```text
.ceru → HIR ┬─ run / run-ir
            ├─ Bytecode → run-vm
            ├─ MIR ┬─ run-mir
            │      ├─ SSA ┬─ run-mir <file> --ssa
            │      │      └─ compute / emit-wgsl
            │      └─ x86-64 LIR → NativeProgram ┬─ emit-asm
            │                                    └─ emit-obj → link
            └─ C / LLVM IR / QBE IL / WAT
```

[HIR](/internals/ir/) · [MIR](/internals/mir/) · [SSA](/internals/ssa/) · [VM](/internals/vm/) · [LIR / Native](/internals/lir-native/)

Native では通常の MIR に加え、SSA から戻した MIR も同じ手順で機械語に変換できます。C・LLVM・QBE・WAT 向けの変換は HIR から始まります。

[プログラミング言語の仕組み](/how/overview/)では、[中間表現](/how/ir/)が必要になる理由を説明します。各段階の入出力と実装箇所は[言語処理系の構成要素索引](/internals/components/)で確認できます。

## HIR の式と VM 命令の対応

HIR は計算を式の形で表し、バイトコードは VM が値を読み、計算して保存する順に命令を並べます。

本体の [examples/hello.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/hello.ceru) で `total` に保存する値は `count + additional` です。

```sh
cerune emit-ir examples/hello.ceru
cerune emit-bytecode examples/hello.ceru
```

v0.13.0 の出力から同じ計算を抜き出します。

```text
#4 %total@2: i64 = #5 add.i64(#6 %count@0:i64, #7 %additional@1:i64)

0004  load 0        ; count
0005  load 1        ; additional
0006  add.i64
0007  store 2       ; total
```

HIR の `#5` はこのコンパイルでの加算式の番号です。VM は2つの値を順に読み、命令 `0006` で加算し、結果をスロット2に保存します。

[図でスタックと出力の変化を追う](/guide/bytecode/)

## 変換前後の命令と対応表

`observe` で同じコンパイルから得た表現をまとめて保存できます。`--ssa` で SSA と変換の対応表を、`--lir` で x86-64 向けの命令を追加します。出力先には新しいディレクトリ名を指定します。

```sh
cerune observe examples/hello.ceru --target x86_64-unknown-linux-gnu --ssa --lir -o hello-observation
```

`program.mir.txt` で変換前、`program.ssa.txt` で SSA 変換後、`program.ssa-map.txt` で対応を確認できます。`observe` は[コンパイル結果を保存して終了](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/main.rs#L223-L251)します。`sources.json` にソース本文が入るため、共有前に確認してください。

## 実行時の診断とソース位置

診断の `node` は式の番号、`bytes` はソース中のバイト範囲です。改行を変えると位置も変わるため、同じファイルを使って実行結果を比べます。

```sh
cerune run examples/runtime_failures/hello_cerune.ceru --diagnostic-format runtime-v1
cerune run-vm examples/runtime_failures/hello_cerune.ceru --diagnostic-format runtime-v1
```

どちらも挨拶、`f32` と `f64` の計算結果を表示します。その後、`u8` の 255  に 1 を足す式で `integer-overflow` が発生し、最後の `99` を表示する前に止まります。

[停止するサンプル](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/runtime_failures/hello_cerune.ceru) · [CLI 仕様](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/cli.ja.md)
