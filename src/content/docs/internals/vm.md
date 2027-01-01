---
title: VM・Bytecode
description: Cerune VM のバイトコード命令、評価スタック、関数フレーム、配列と文字列の扱い、実行時診断を説明します。
---

[Cerune VM](/internals/components/#vm) は、[HIR](/internals/ir/) から生成した[バイトコード](/internals/components/#bytecode)を実行します。計算途中の値をスタックに積み、次の命令が必要な値を取り出します。`run-vm` で VM を、`run` で HIR 実行器を、`run-mir` で MIR 実行器を使えます。

## HIR から VM への経路

```text
Cerune → AST → HIR
               ├─ run / run-ir
               ├─ MIR → run-mir
               └─ Bytecode → Cerune VM → run-vm
```

`emit-bytecode` は命令を読むためのテキストを出力します。`run-vm` はソースからバイトコードを作って実行します。後で実行する小さなプログラムには [`build vm` と `run-image vm`](/cli/overview/#命令の保存と再実行) を使い、VM 命令とソース全文を JSON ファイルに保存します。

## プログラムと命令

バイトコードには、プログラムの入口と関数ごとの命令列、型とスロットの情報、文字列と配列に使うメモリの上限が含まれます。表は実装で使う命令名です。

| 命令・要素 | 何を行うか |
| --- | --- |
| `PushInteger` / `PushString` | 値を評価スタックへ置く |
| `Load` / `Store` / `Assign` | 局所スロットからの読み取り、初期化、再代入 |
| `Construct` / `FieldGet` | 名前付き積型などの値を作る、フィールドを取り出す |
| `Call` / `Return` | 関数を呼び出し、呼び出し元へ戻る |
| `JumpIfFalse` / `Jump` | 条件分岐とループの移動先を選ぶ |
| `Add` / `Divide` など | 元の数値型を保って演算し、必要な失敗条件を検査 |
| `ArrayAllocate` / `ArrayInitialize` / `ArrayRetain` など | 動的配列の確保・初期化・所有操作 |
| `Print` / `Write` / `Flush` | 実行時の出力 |
| `Halt` | 入口の命令列を終了 |

例えば `Print` で `i64` の値を表示する命令は、`emit-bytecode` の一覧では `print.i64` と表記されます。

## 評価スタックと関数フレーム

VM は現在の**命令番号（PC）**、式の値を置く**評価スタック**、変数の値を置く**局所スロット**を使います。

関数を呼ぶと、引数と局所値を保持するフレームが用意されます。引数は対応するスロットに入り、`Return` で戻り値が呼び出し元に渡されます。各スロットには型と変更の可否が記録されます。初期化前の読み取りや不正な再代入はエラーになります。

プログラムの入口にはトップレベルの実行文か、引数のない `main` を使います。明示的な `main` の呼び出しと最後の `Halt` はコンパイラが補います。

## フィールドの参照と更新式

[名前付き積型の更新式](/reference/product-types/#式の評価順)では、元の値を先に評価し、続いて変更するフィールドの式を記述順に評価します。[荷物の例](/paradigms/objects/#値の更新とコピー)を `style_parcel.ceru` として保存し、`pack` が 500 g の荷物に梱包材 50 g を加えるときの命令を確認します。

```sh
cerune emit-bytecode style_parcel.ceru
cerune run-vm style_parcel.ceru --array-heap-limit 0
```

`pack` の式は `Parcel { ..parcel, grams: parcel.grams + extra }` です。v0.13.0 で `pack` の命令列を見ると、冒頭に `load 0` が 2 回並びます。

```text title="pack"
0000  load 0        ; parcel
0001  load 0        ; parcel
0002  field.get %Parcel@0.%grams@1
0003  load 1        ; extra
0004  add.i64
0005  construct.from_base %Parcel@0 [%grams@1:explicit]
0006  return.value
```

| 命令番号 | 評価スタックでの処理 |
| --- | --- |
| `0000` | `..parcel` の元の値を積みます。荷物の番号は 42、重さは 500 g です。 |
| `0001` ～ `0002` | 同じ荷物をもう一度読み、そこから `grams` の値 500 を取り出します。最初に積んだ値は下に残ります。 |
| `0003` ～ `0004` | `extra` の値 50 を積み、500 と足して 550 を得ます。 |
| `0005` ～ `0006` | 元の値から番号 42 を引き継ぎ、重さを 550 g にした値を作って返します。 |

`run-vm` の出力は順に `(42, 500, false)` と `(42, 550, true)` です。元の重さは保たれ、梱包後の荷物だけが 500 g を超えます。この例は動的配列を使わないので、配列の上限が 0 バイトでも実行できます。

**v0.14.0 開発版**　[VM の実装](https://github.com/Cerune-Lang/Cerune/blob/0be012d568488021551c621a399e43f9e74e9f8b/src/vm/aggregate.rs)では、2 回の `load` で同じ荷物のフィールドを参照できます。更新する時点で元の値が残っていれば、新しい荷物のためにフィールドをコピーします。[伝票を 1,600 回読む計測例](https://github.com/Cerune-Lang/Cerune/blob/0be012d568488021551c621a399e43f9e74e9f8b/experiments/timing/calls.ja.md#レコードの読み取りと更新)で、VM が実行中にメモリを確保する回数の変化を確認できます。

## 分岐と短絡評価

`||` は左辺が真なら右辺の評価を省きます。VM は条件によって命令の行き先を変え、右辺の関数呼び出しを飛ばします。[公開版 v0.13.0 のソース](/guide/getting-started/#本体のサンプル)で、[ループ内の条件式](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ir_stages/control_flow.ceru) `i == 0 || accept(i)` を調べます。

```sh
cerune emit-bytecode examples/ir_stages/control_flow.ceru
cerune run-vm examples/ir_stages/control_flow.ceru
cerune run examples/ir_stages/control_flow.ceru
cerune run-mir examples/ir_stages/control_flow.ceru
```

最初のコマンドで入口の命令列を見ると、`0021 jump-if-false 0024` が左辺の結果を調べます。真なら `0023 jump 0026` で呼び出しを飛ばし、偽なら `0024` から引数を読み、`0025 call 0 1` で `accept` を呼びます。

残りの 3 コマンドでは、いずれも `accept(2)` が表示する `2` と、最後の合計 `4` が順に出ます。

```text
2
4
```

同じ例を保存して実行する場合は、`--include-sources` を付け、`-o` に新しいファイル名を指定します。`run-image vm` も同じ 2 行を表示します。

```sh
cerune build vm examples/ir_stages/control_flow.ceru --include-sources -o loop.vm.json
cerune run-image vm loop.vm.json
```

## 配列・文字列とメモリ使用量の上限

VM はバイトコードの命令に従って配列や文字列の領域を確保、保持、解放します。配列を値でコピーすると、元の要素を変更してもコピーに保存した値は保たれます。

`--array-heap-limit <bytes>` は動的配列の要素、`--string-heap-limit <bytes>` は動的文字列のデータに使う領域の上限です。個別に設定でき、既定値はそれぞれ 64 MiB です。

## エラーの種類とソース位置

VM はゼロ除算、整数演算の桁あふれ、配列の添字が範囲外の場合や、メモリ使用量が上限を超えた場合に停止理由を報告します。スタックの値の不足や初期化前のスロットの読み取りは、命令列の不整合として報告します。

各命令には元の HIR の `NodeId` とソース位置 `Span`、またはコンパイラが補った命令であることを示す印が付きます。通常の診断では命令番号とソース位置を、`runtime-v1` では停止理由、ノード番号、ソースのバイト範囲を確認できます。

```sh
cerune run-vm examples/runtime_failures/call_sequence.ceru --diagnostic-format runtime-v1
```

この例では、`divide(2)` の次の呼び出しを `false && ...` の短絡評価で飛ばし、最後の `divide(0)` で停止します。停止前の出力は残ります。`division-by-zero` が指すのは関数内の `10 / value` です。通常の診断では関数 0 の命令 `0006` と表示されます。

## Rust からの関数呼び出し

Rust では [VM の埋め込み API](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/vm-embedding.ja.md) の `resolve_function` に `Arc<BytecodeProgram>` と関数名を渡します。選んだ関数を `invoke_function` で繰り返し呼び出し、戻り値と出力を受け取れます。

公開版 v0.13.0 の `HostValue` は、`bool`、符号付きと符号なしの 8・16・32・64 ビット整数、`f32`、`f64` を扱えます。引数には宣言した型に合う値を渡します。例えば `i64` の引数には `HostValue::I64(2)` を使います。戻り値の型が `void` なら `return_value()` は `None` です。

## 一次資料と実例

- [コンパイラの設計](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/architecture.ja.md)
- [Bytecodeの実装](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/bytecode.rs)
- [VMの実装](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/vm.rs)
- [control_flow.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ir_stages/control_flow.ceru)
- [call_sequence.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/runtime_failures/call_sequence.ceru)
- [CLI](/cli/overview/)
