---
title: MIR
description: Cerune の MIR で基本ブロックと命令が表す評価順、型付きの値と所有、検証と実行の規則を説明します。
---

Cerune は [HIR](/internals/ir/) の文や式を命令に展開し、[MIR](/internals/components/#mir) を作ります。命令を[基本ブロック](/internals/components/#basic-block)にまとめ、どこで分岐するか、どの変数や一時値に結果を入れるかを明示します。

## HIR から MIR への変換

```text
Cerune → AST → HIR → MIR
                     ├─ emit-mir / run-mir
                     ├─ SSA → run-mir <file> --ssa
                     │   └─ MIR + copy → x86-64 LIR
                     └─ x86-64 LIR
```

HIR の `if`、`while`、`for` を MIR に変換すると、条件、本文、更新、終了の各処理を基本ブロックに配置し、処理が移る先をブロックの番号で示します。通常の MIR では、同じ局所変数に再代入できます。

[SSA](/internals/ssa/) に変換すると、値を定義するたびに新しい名前が付きます。x86-64 向けには、通常の MIR から直接 LIR を作るか、SSA の分岐先へ値を渡す `copy` 命令を加えて MIR に戻してから LIR を作ります。どちらも LIR から [`NativeProgram`](/internals/lir-native/) を作り、アセンブリやオブジェクトファイルを生成します。

## MIR に表れる要素

| 要素 | 役割 |
| --- | --- |
| `bbN` | 関数内の基本ブロック |
| `%N` | 型付きの局所値や一時値 |
| `iN` | 関数内の命令番号 |
| `jump` / `branch` | 次に進むブロックの指定、または条件による選択 |
| 終端命令 | ブロックの末尾に置く分岐や関数からの復帰など |
| `hir=#N` | 元の HIR の `NodeId` |
| `source=N bytes=A..B` | ソースの番号と UTF-8 のバイト範囲 |

番号はコンパイルごとに付きます。例えば `i13` は MIR の命令、`hir=#18` はその命令のもとになった HIR の文や式を示します。

MIR の値には整数の幅、浮動小数点数の精度、配列や文字列などの型が残ります。x86-64 向けのレジスタ、スタック上の配置、関数の呼び出し規約は LIR で決めます。

## 評価順・制御フロー・所有操作

MIR は HIR で決まった式の評価順に従い、各操作を実行する順番を示します。

- `&&` と `||` の右辺は、必要な場合だけ実行する分岐に変換します。
- `while` の `continue` は条件へ、更新式のある `for` の `continue` は**更新ブロック**へ進みます。`break` はループの出口へ進みます。
- 検査付きの算術演算、数値変換、配列の添字検査では、失敗した理由とソースの位置をたどれます。
- 配列の確保、要素の初期化、文字列や配列の保持と解放を、必要な順番で命令にします。
- 入れ子の配列要素への代入では、各添字を先に評価して検査し、成功してから右辺を評価します。

`copy` は局所値や一時値の中身を読み取ります。配列の要素を独立して保持する必要があるときは、要素のコピーに必要な操作も命令に表れます。

## MIR の出力と読み方

`emit-mir` は既定で最適化前の MIR を表示します。`--ssa` を付けると、元の MIR とそこから作った SSA を一緒に読めます。

[公開版 v0.13.0 のソース](/guide/getting-started/#本体のサンプル)で、[ループの分岐](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ir_stages/control_flow.ceru)を調べます。ファイルに保存する場合は、先に `target` フォルダーを用意します。

```sh
cerune emit-ir examples/ir_stages/control_flow.ceru
cerune emit-mir examples/ir_stages/control_flow.ceru
cerune emit-mir examples/ir_stages/control_flow.ceru -o target/control_flow.mir.txt
```

| HIR の文や式 | MIR の命令と行き先 |
| --- | --- |
| `#18 continue` | `i13 jump bb4` で `derived=for-update` の更新処理へ進む |
| `#23 break` | `i20 jump bb3` で `derived=loop-exit` の出口へ進む |
| `#25 or.short_circuit.bool` | `i27 branch %15 bb14 bb13` で、左辺が真なら合流先の `bb14`、偽なら右辺を評価する `bb13`（`derived=short-circuit-rhs`）へ進む |

## MIR の直接実行

`run-mir` は MIR 実行器で基本ブロックをたどり、命令を実行します。HIR から直接実行する `run`、バイトコードを実行する `run-vm` と出力を比べられます。

```sh
cerune run examples/ir_stages/control_flow.ceru
cerune run-mir examples/ir_stages/control_flow.ceru
cerune run-vm examples/ir_stages/control_flow.ceru
```

どの実行方法でも `2` と `4` が順に出ます。`i` が 0 なら短絡評価、1 なら `continue`、3 なら `break` で `accept` の呼び出しを飛ばすため、関数が表示するのは 2 だけです。合計には 1 と 3 が加わります。

`run-mir <file> --ssa` は SSA を直接実行します。最適化を試すときは `--pass` で変換を選びます。

## MIR の検証と制限

MIR の検証器は、命令や分岐の参照先、型、ブロック終端、読み取り前の初期化、添字検査の順序、引数の所有や借用を検査します。

同じ記憶領域を複数の値が参照する場合や、配列を一部だけ初期化した場合の寿命の検証には制限があります。保持や解放の順序を調べるときは、命令の確認に加えて各実行方法の結果を比較します。

`emit-mir` の先頭にある `Cerune MIR v0.1` は、命令を読むためのテキスト形式の版です。実行するときは `run-mir` に元のソースを指定します。

## 一次資料とサンプル

- [HIR／MIR／LIRの段階設計](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/ir-stages.ja.md)
- [独立したMIR実行器](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/mir-executor.ja.md)
- [NativeへのMIR入力](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/native-mir.ja.md)
- [IR段階の実行例](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ir_stages/README.md)
- [所有と解放の例（owned_values.ceru）](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ir_stages/owned_values.ceru)
- [CLI](/cli/overview/)
