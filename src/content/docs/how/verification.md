---
title: 実行結果の検証
description: 期待値との照合と差分テストの方法を学び、実行方式ごとの出力、終了コード、停止理由、停止位置を比べます。
---

## 一般的なしくみ

処理系の動作を検証するときは、まず何を比べるかを決めます。出力の内容と順序、終了コード、エラーの原因や発生位置などが比較の対象です。

- **期待値との照合**では、仕様や手計算から求めた答えと、実行結果を比べます。
- [差分テスト](/internals/components/#verification)では、複数の実装に同じプログラムと入力を与え、結果を比べます。一つの実装だけが違う結果を出したら、どの段階で差が生まれたかを調べます。

[品物を 1 個追加する例](/how/semantics/)では、代入の位置を変えると、最後の金額は同じでも最初に表示する金額が変わりました。両方の金額を表示順に比べれば、この違いを検出できます。

すべての実行器が同じ処理で単価を取り違えていれば、どの経路で計算しても金額は一致しますが、答えは誤りです。手計算で求めた金額とも比べると、こうした誤りに気付けます。

## Cerune の 4 経路による差分テスト

[ランタイムの役割](/how/runtime/)で使った `receipt.ceru` を UTF-8、改行 LF で保存します。Cerune v0.13.0 で、注文の個数と料金を出力する例です。

```cerune title="receipt.ceru"
import "std:env" as env;

fn price(units: i64) -> i64 {
    return 2 + units * 3;
}

units: i64 = env::arg_count();
print(units);
receipt: [i64] = array_copy([units, price(units)]);
print(receipt[1]);
```

`--` より後の 4 語が注文した品物です。個数は `4`、料金は `2 + 4 × 3 = 14` です。明細の動的配列には `i64` の要素が 2 個あります。1 要素は 8 バイトなので、[配列の要素に必要なメモリ](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/owned-arrays.ja.md#L136-L150)は `8 × 2 = 16` バイトです。

### 配列のメモリ確保に成功する場合

順に HIR、MIR、SSA 形式の MIR、バイトコード VM で実行します。どのコマンドも同じ入力と上限を使います。

```sh
cerune run receipt.ceru --array-heap-limit 16 -- tea milk bread rice
cerune run-mir receipt.ceru --array-heap-limit 16 -- tea milk bread rice
cerune run-mir receipt.ceru --ssa --array-heap-limit 16 -- tea milk bread rice
cerune run-vm receipt.ceru --array-heap-limit 16 -- tea milk bread rice
```

各コマンドの終了コードは `0` で、標準出力には次の 2 行が残ります。

```text
4
14
```

### 配列のメモリ確保に失敗する場合

上限を 15 バイトに下げ、比較しやすいように診断の書式を `runtime-v1` にそろえます。

```sh
cerune run receipt.ceru --array-heap-limit 15 --diagnostic-format runtime-v1 -- tea milk bread rice
cerune run-mir receipt.ceru --array-heap-limit 15 --diagnostic-format runtime-v1 -- tea milk bread rice
cerune run-mir receipt.ceru --ssa --array-heap-limit 15 --diagnostic-format runtime-v1 -- tea milk bread rice
cerune run-vm receipt.ceru --array-heap-limit 15 --diagnostic-format runtime-v1 -- tea milk bread rice
```

各コマンドは `4` と改行を標準出力に書き、終了コード `1` で停止します。標準エラー出力には次の 1 行が残ります。

```text
cerune: runtime-v1 code=allocation-limit-exceeded node=118 file=1 bytes=147..180
```

`bytes=147..180` の範囲は `array_copy([units, price(units)])` です。もし 1 経路だけ標準出力が空なら、停止理由と位置が一致していても、先に表示したはずの個数が失われています。この例ではそこまで確かめて初めて、意図した停止を再現できたと判断します。

## 実行記録の有無による出力と終了コードの比較

上限は 15 バイトのまま、今度は実行記録を取ります。出力や終了コードは変わるでしょうか。`receipt.jsonl` は新しいファイル名にしてください。

```sh
cerune run receipt.ceru --array-heap-limit 15 --trace receipt.jsonl --diagnostic-format runtime-v1 -- tea milk bread rice
```

先ほどと同じ個数、診断、終了コードが得られます。記録の末尾は次の 2 行です。

```text
{"schema":"trace-v1","seq":5,"event":"stop","code":"allocation-limit-exceeded","node":118,"file":1,"start":147,"end":180}
{"schema":"trace-v1","event":"end","status":"complete"}
```

すぐ上には `price` からの復帰を示す `return` があります。料金の計算は済んでいます。その後、明細を保存するときに停止したため、料金を表示する行までは進みませんでした。

ほかの 3 経路も、それぞれ異なるファイル名で記録を取って比較できます。[Cerune の回帰試験](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/tests/execution_output_cli/trace.rs#L438-L452)にも、通常の実行結果と記録の両方を照合する例があります。

## 検証結果の読み方

ここまでの例では、注文数を 4 個に固定して、メモリの上限を変えました。最後の引数 `rice` を外して、3 個の注文でも試してみましょう。料金が 11 に変わっても、明細に保存するのは個数と料金の 2 項目です。必要な容量は 16 バイトのままです。

実際に注文を送信する処理を扱うときは、手元で繰り返し試せるように、架空の注文と保存したテスト用の応答を使います。外部への送信を伴う実行を調べるには、まず[保存済みの記録](/how/observation/)を確認します。

[このガイドの目次](/how/overview/)に戻るか、[プロジェクトの自動テスト](/guide/testing/)で期待する出力と停止理由をテストに残してみましょう。
