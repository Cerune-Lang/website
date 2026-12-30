---
title: コンパイラ内部
description: 足し算の命令と、桁あふれで停止した式をソースまで追います。
---

[プログラミング言語の仕組み](/how/overview/)では、`price.ceru` の料金計算を例に、ソースコードを読んで実行するまでを追います。[中間表現の入門](/how/ir/)で足し算と掛け算を見たら、ここでは `hello.ceru` の足し算がどの命令になるかを確かめましょう。

[字句解析器](/internals/components/#lexer)がソースコードをトークン列に変え、[構文解析器](/internals/components/#parser)がトークンを組み合わせて[抽象構文木（AST）](/internals/components/#ast)を作ります。[意味解析](/internals/components/#semantic-analysis)で分かった名前の参照先や式の型を使って、Cerune は [HIR](/internals/components/#hir) を組み立てます。ここから先はコマンドに応じて経路が変わります。

```text
.ceru → HIR ┬─ run
            ├─ Bytecode → run-vm
            ├─ MIR ┬─ run-mir
            │      ├─ SSA → run-mir … --ssa
            │      │      └→ compute / emit-wgsl
            │      └─ [--ssa] → x86-64 LIR ┬─ ASM
            │                              └─ Object → link
            └─ C / LLVM IR / QBE IR / WAT
```

[HIR](/internals/ir/) · [MIR](/internals/mir/) · [SSA](/internals/ssa/) · [VM](/internals/vm/) · [LIR / Native](/internals/lir-native/)

各段階の入出力と実装箇所は[言語処理系の構成要素索引](/internals/components/)で調べられます。

## 足し算を見つける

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

## 変換前後を残す

```sh
cerune observe examples/hello.ceru --target x86_64-unknown-linux-gnu --ssa --lir -o hello-observation
```

新しいディレクトリを指定します。`program.mir.txt` で変換前、`program.ssa.txt` で SSA 変換後、`program.ssa-map.txt` で対応を確認できます。`observe` は[コンパイル結果を保存して終了](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/main.rs#L223-L251)します。`sources.json` にソース本文が入るため、共有前に確認してください。

## どの式で停止したか

```sh
cerune run examples/runtime_failures/hello_cerune.ceru --diagnostic-format runtime-v1
cerune run-vm examples/runtime_failures/hello_cerune.ceru --diagnostic-format runtime-v1
```

どちらも挨拶、`f32` と `f64` の計算結果を表示します。その後、`u8` の 255 に1を足す式で `integer-overflow` が発生し、最後の `99` は出ません。診断の `node` は式の番号、`bytes` はソース中のバイト範囲です。改行を変えると位置も変わるので、同じファイルで比較します。

[停止するサンプル](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/runtime_failures/hello_cerune.ceru) · [CLI 仕様](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/cli.ja.md)
