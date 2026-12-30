---
title: Cerune IR（HIR）
description: 型と名前の参照先を記録する高水準中間表現、HIR の直接実行、ソースと生成した命令の対応を説明します。
---

[Cerune IR（HIR）](/internals/components/#hir) は、ソースに書いた文や式に、名前の参照先や型を記した高水準の中間表現です。たとえば[料金を求める式](/how/ir/) `units * 3` の `units` がどの仮引数を指すか、積が何型になるかを調べられます。実行器もコード生成器もこの情報を使います。

## コンパイラ内での位置

コンパイラはソースから抽象構文木（AST）を作り、名前の参照先と型を決めて HIR を作ります。ここから実行方法や生成したいコードに合わせて変換を進めます。

```text
Cerune → AST → HIR
               ├─ run / run-ir
               ├─ MIR → run-mir / SSA / x86-64 LIR
               ├─ Bytecode → run-vm
               └─ C / LLVM IR / QBE IL / WAT
```

C、LLVM IR、QBE IL、WAT と VM 用のバイトコードは HIR から生成できます。x86-64 向けには [MIR](/internals/mir/) から直接、または SSA を経て MIR に戻してから LIR を作ります。さらに LIR から作った命令列 `NativeProgram` を、`emit-asm` はアセンブリとして表示し、`emit-obj` は SASHIMI で符号化してオブジェクトファイルに保存します。

## HIR に保持される情報

| 情報 | HIR での扱い |
| --- | --- |
| 式の型 | `i64`、`f32`、`string`、配列や名前付き型など、式ごとに決まった型を記す |
| 型推論 | `infer` の位置には推論で決まった型を記す |
| 名前の参照 | 同じ名前で宣言した変数も、宣言ごとの ID で参照先を示す |
| 数値変換 | 明示的な変換に、変換元と変換先の型を記す |
| 制御構文 | `if` の条件と分岐先、`while` や `for` の本体、`break` や `continue` を保持する |
| ソースとの対応 | 文や式の番号 `NodeId` とソースの位置 `Span` を保持する |

例えば `value: infer = 42;` の `value` は、HIR では `i64` です。各実行器やコード生成器は、この型を使って整数の演算を選びます。基本ブロックや一時値は MIR で、x86-64 のレジスタやスタック上の配置は LIR で決まります。

## NodeId とソース位置

`NodeId` は一度のコンパイルで HIR の文や式に付ける通し番号です。`emit-ir` では `#0`、`#1` のように表示されます。`Span` はソースの範囲を UTF-8 のバイト位置で示し、開始位置から終了位置の手前までを指します。複数の文や式が同じ範囲に対応する場合も、番号で一つずつ特定できます。

ソースやコンパイラの版を変えると番号が変わることがあります。同じコンパイルで作った HIR、MIR、生成命令の間で番号を照合します。コンパイラが補った操作には、そのことを示す印が付きます。

## HIR の表示と保存

`emit-ir` は HIR を読むためのテキストを標準出力に書き出します。`-o` を付けるとファイルに保存できます。[公開版 v0.13.0 のソース](/guide/getting-started/#本体のサンプル)のあるフォルダーで実行します。

```sh
cerune emit-ir examples/ir_execution.ceru
cerune emit-ir examples/ir_stages/control_flow.ceru -o control_flow.ceir
```

1 行目の出力では `%names@1` と `%saved@2` がそれぞれの変数を表し、型はどちらも `[string; 2]` です。2 行目が保存する `control_flow.ceir` では、`for.loop` の中にループの条件、本文、更新の式があります。

後で実行する小さなプログラムには [`build ir` と `run-image ir`](/cli/overview/#命令の保存と再実行) を使います。`--include-sources` を付けると、実行用の HIR とソース全文を JSON に保存します。`-o` には新しいファイル名を指定します。

```sh
cerune build ir examples/ir_execution.ceru --include-sources -o greeting.ir.json
cerune run-image ir greeting.ir.json
```

## HIR の直接実行

`run` と `run-ir` は HIR 実行器が文や式を直接評価します。`run-vm` は同じ HIR からバイトコードを作って VM で実行します。どちらも、式の評価順、短絡評価、配列のコピー、停止条件について同じ規則に従います。

```sh
cerune run examples/ir_execution.ceru
cerune run-ir examples/ir_execution.ceru
cerune run-vm examples/ir_execution.ceru
```

この例では、`names` を `saved` にコピーしてから `names[0]` を `"IR"` に変更します。上の `run-image ir` とこの 3 通りの実行で、いずれも `Hello, IR`、`Hello, 世界`、`["Cerune", "世界"]` が順に表示されます。コピーには変更前の値が残ります。

## MIR や生成命令との対応

分岐を含む式がどの命令になるかを、`control_flow.ceru` の短絡評価で確認します。

```sh
cerune emit-ir examples/ir_stages/control_flow.ceru
cerune emit-mir examples/ir_stages/control_flow.ceru
cerune run-mir examples/ir_stages/control_flow.ceru
```

HIR の `#29 call %accept@0` に対応する MIR の呼び出しには `hir=#29` が付きます。左辺だけで条件が成立する場合はこの命令を飛ばすので、実行時に `accept` が表示するのは `2` だけです。最後に合計の `4` が出ます。

`observe` を使うと、同じコンパイルで作った HIR、MIR、注釈付きアセンブリを保存できます。`--target` で生成先を、`-o` で新しいディレクトリ名を指定します。親ディレクトリの `target` を先に用意します。

```sh
cerune observe examples/ir_stages/control_flow.ceru --target x86_64-unknown-linux-gnu -o target/control-flow-observation
```

`program.ceir`、`program.mir.txt`、`program.origins.s` の番号を照合できます。`sources.json` にはソース全文が入ります。実際に通った分岐を調べるには[実行トレース](/cli/trace/)を使います。

## 用途・制限と一次資料

HIR の整数型は値の範囲や演算を決めます。その値を格納するレジスタの幅や命令の選択は生成先によって変わります。変換前後の命令を比較するときは、コンパイラの版、生成先、選んだ最適化をそろえます。

- [コンパイラ構成とCerune IR](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/architecture.ja.md)
- [IR Executorの設計](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/ir-executor.ja.md)
- [可観測性の契約](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/observability.ja.md)
- [IR段階のサンプル](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ir_stages/README.md)
- [CLIの使い方](/cli/overview/)
