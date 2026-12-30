---
title: SSA
description: MIR から静的単一代入形式（SSA）への変換、ブロック引数、実行と検証、最適化と Native コード生成を説明します。
---

Cerune は [MIR](/internals/mir/) を[静的単一代入形式（SSA）](/internals/components/#ssa) に変換できます。整数などの値には、定義するたびに新しい番号を付けます。分岐の先で処理が合流するときは、実際に通った経路から値を渡し、合流先のブロックで引数として受け取ります。

`emit-mir` に `--ssa` を付けると、元の MIR と変換後の SSA を見比べられます。さらに [最適化](/internals/components/#optimization) を試すには `--pass` でパスを指定します。

## MIR から SSA への変換

```text
Source → HIR → MIR ┬─ run-mir <file>
                   └─ SSA ┬─ run-mir <file> --ssa
                          ├─ emit-mir <file> --ssa
                          └─ MIR → x86-64 LIR → NativeProgram → ASM / Object
```

元のCeruneソースでは`mut`による再代入を引き続き使えます。SSAでは、再代入ごとに別の`ValueId`を使います。

SSAに変換するのは、現在は`bool`、各整数型、`f32`、`f64`の局所値と一時値です。文字列、配列、名前付き型などは**型付きslotを残します**。動的配列の要素やheap全体をSSA化する仕組みではありません。

## ブロック引数と値の合流

次は値の合流を説明する**概念的な略記**です。実際のCeruneの出力をそのまま転載したものではなく、命令や出自の表示を省いています。

```text
非SSA MIR:
  then: total = checked_add(total, 2); jump join
  else: total = checked_add(total, 4); jump join
  join: use total

SSA:
  then: v_then = checked_add(v_seed, 2); jump join(v_then)
  else: v_else = checked_add(v_seed, 4); jump join(v_else)
  join(v_total: u8): use v_total
```

`join`に入るとき、**実際に通った辺の値**が`v_total`へ渡されます。この方式はLLVM IRの`phi`命令と役割が似ていますが、Ceruneはブロック引数と辺の引数で表します。

ループにも同じ仕組みを使います。値番号はプログラム内の**定義位置**を示します。ループの命令が実行時に一度しか実行できないという意味ではありません。

## 辺の値はまとめて渡す

複数のブロック引数は、**すべての入力を先に読み、その後まとめて束縛**します。

```text
head(left: u8, right: u8, index: u8):
  ...
  jump head(right, left, next_index)
```

この例では`left`と`right`を入れ替えても、古い値を失いません。SSAから通常のMIRへ戻すときも、補助ブロックと一時値を使って同じ動作を再現します。引数の受け渡しに、不要な所有コピーや確保を追加しません。

## SSA の観測と直接実行

[Cerune本体のssa_values.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ir_stages/ssa_values.ceru)では、条件分岐での値の合流、`continue`を含むループ、2つの値の入れ替えを確認できます。

Cerune リポジトリのルートで次のコマンドを実行します。`emit-mir` は元の MIR と SSA を順に出力します。`run-mir` でファイル名の後に `--ssa` を指定すると、SSA 専用の実行器が各ブロックと値を直接評価します。

```sh
cerune emit-mir examples/ir_stages/ssa_values.ceru --ssa -o ssa_values.ssa.txt
cerune run examples/ir_stages/ssa_values.ceru
cerune run-mir examples/ir_stages/ssa_values.ceru
cerune run-mir examples/ir_stages/ssa_values.ceru --ssa
cerune run-vm examples/ir_stages/ssa_values.ceru
```

4 経路とも次の 4 行を表示します。

```text
14
16
20
10
```

`--ssa` は `emit-mir`、`run-mir`、`emit-lir`、`emit-asm`、`emit-obj`、`observe` で使えます。`run` は HIR、`run-vm` はバイトコードを実行します。

## SSA から MIR への変換と Native コード生成

Native コードを生成する場合、Cerune は SSA を検証してから通常の MIR に戻し、x86-64 LIR に変換します。その後、同じ命令列からアセンブリまたはオブジェクトファイルを生成します。

```sh
cerune emit-asm examples/ir_stages/ssa_values.ceru --ssa --target x86_64-unknown-linux-gnu --annotate-origins -o ssa_values.s
```

分岐先へまとめて渡す値は、必要に応じて補助ブロックで一時変数にコピーします。通常の MIR から直接生成した場合に比べて、命令数やスタック使用量が増えることがあります。

## 一度のコンパイルで保存できる情報

`observe` は同じコンパイルから元の MIR、SSA、再変換した MIR、変換の対応表、通常の経路と SSA 経由のアセンブリを保存します。`--target` と `-o` が必須です。出力には新しいディレクトリ名を指定します。

```sh
cerune observe examples/ir_stages/ssa_values.ceru --ssa --target x86_64-unknown-linux-gnu -o ssa-observation
```

## 検証する項目と制限

SSAの検証器は、値の二重定義、使用前の定義、支配関係、ブロック引数の数と型、slotの初期化、添字検査、元MIRとの対応などを確認します。

- 到達できないMIRブロックは、削除せず**未変換の記録**として保持します。したがって、保存した全ブロックがSSA化されるわけではありません。
- heap全体をSSAにするMemory SSAや、配列要素ごとのSSAは未実装です。
- 定数畳み込みなどの最適化passは、この変換では実行されません。
- 検証成功は、heapの参照関係や値の寿命が完全に安全であること、変換一般の意味が正しいことの形式証明ではありません。
- 出力される`Cerune scalar SSA v0.1`は観測テキストであり、読み込んで実行する配布形式ではありません。

SSAからMIRへ戻した後のNative生成は[LIR・Nativeコード生成](/internals/lir-native/)を参照してください。

## 定数畳み込み

定数畳み込みは、定数だけで結果が決まり、安全に評価できる式をその値に置き換える最適化です。[色の合成の作例](/guide/compute/)と同じファイルにある関数 `exposure` で変化を確かめます。

```sh
cerune emit-mir examples/compute/cells.ceru --ssa
cerune emit-mir examples/compute/cells.ceru --ssa --pass ssa-const-fold-v1
```

`mir-i4` の乗算 `2 * 3` が 6 に置き換わり、元の式の位置はそのまま残ります。桁あふれを起こす乗算は、その式を通ったときだけ停止するよう命令を残します。[規則と検証手順](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/ssa-constant-folding.ja.md)

## ループ不変式の移動

ループのどの反復でも同じ結果になる計算のうち、先に評価しても出力や停止条件が変わらないものをループの外に移します。

[pixels.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/experiments/timing/pixels.ceru) では同じ行の赤と緑は一定で、青は画素の位置によって変わります。次の2つの出力で `scanline` の SSA を比べます。

```sh
cerune emit-mir experiments/timing/pixels.ceru --ssa
cerune emit-mir experiments/timing/pixels.ceru --ssa --pass ssa-licm-v1
```

赤と緑を取り出すビット AND の命令 `mir-i11` を探しましょう。ループ本体の `bb2` から入口の `bb0` に移り、元の式の番号は `hir=#11` のままです。時計を読む処理や変数による除算はループ内に残ります。先に実行すると画素数がゼロのときにも時刻を読んだり、ゼロ除算で止まったりするためです。[移動できる命令と条件](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/ssa-licm.ja.md)

## 一次資料と実行例

- [MIRのSSA変換（実装と検証）](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/mir-ssa.ja.md)
- [MIRと他の中間表現](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/ir-stages.ja.md)
- [SSAの実行例](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ir_stages/README.md)
- [ssa_values.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ir_stages/ssa_values.ceru)
- [CLIの使い方](/cli/overview/)
