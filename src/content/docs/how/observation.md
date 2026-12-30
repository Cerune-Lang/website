---
title: 可観測性と実行記録
description: 料金の関数が呼ばれた行、値を返した行、途中で止まった行を記録から読み取ります。
---

## 一般の仕組み

実行結果の `14` を見ただけで、どの関数が呼ばれたか分かるでしょうか。**可観測性**を考えるときは、「何が知りたいか」「どの記録があれば確かめられるか」を組み合わせます。

たとえば、関数に入った順番を知るには、呼び出すたびに関数名と呼出し位置を記録します。結果の計算式を知るには、対応するソースの式や命令も読みます。実行中に集めた情報を後で調べる方法は、[GDB のトレースポイント](https://sourceware.org/gdb/current/onlinedocs/gdb.html/Tracepoints.html)にもあります。

## Cerune で 1 回の計算をたどる

```cerune title="price.ceru"
fn price(units: i64) -> i64 {
    return 2 + units * 3;
}

print(price(4));
```

Cerune v0.13.0 で、記録を付けたときと通常の実行で出力を比べます。記録先には[新しいファイル名](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/runtime/trace/file.rs#L479)を使います。この例は同じ数値から料金を求めるだけなので、繰り返し実行して比較できます。

```sh
cerune run price.ceru
cerune run price.ceru --trace price.jsonl
```

どちらも `14` を表示します。LF 改行で保存した例の `price.jsonl` は次の 3 行です。各行に 1 件の記録があります。

```text
{"schema":"trace-v1","seq":1,"event":"call","function":"price","node":7,"file":0,"start":65,"end":73}
{"schema":"trace-v1","seq":2,"event":"return","function":"price","node":0,"file":0,"start":34,"end":55}
{"schema":"trace-v1","event":"end","status":"complete"}
```

| 調べたいこと | 読む欄 | この例で分かること |
| --- | --- | --- |
| どこから呼んだか | `seq=1`、`call`、`node=7` | 5 行目の `price(4)` |
| どこで値を返したか | `seq=2`、`return`、`node=0` | 2 行目の `return 2 + units * 3;` |
| 記録が最後まで残ったか | `end`、`status` | `complete` まで保存された |

`file` はファイル番号、`start` と `end` は先頭を 0 とした UTF-8 のバイト位置です。`65` から `73` の直前までを読むと `price(4)` です。改行や空白の違いで位置は変わります。`node` はそのコンパイルでの番号なので、実行に使ったソースも一緒に保管しましょう。

[中間表現](/how/ir/)と照合するには、同じファイルで次のコマンドを実行します。

```sh
cerune emit-ir price.ceru
```

```text
#6 print.i64 #7 call %price@0(#8 4i64):i64
```

記録の `node=7` が指すのは `#7 call` です。外側の `#6 print.i64` は、関数が返した値を受け取って表示します。

## 実行を増やさずに読み返す

```sh
cerune debug-trace price.jsonl --event 1
```

[記録を読むコマンド](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/debug_trace.rs)に渡すのは保存したファイルです。出力の `event` には指定した呼出し、`calls` にはそのときの呼出しの列があります。実行中の値を変更する操作は要りません。実際にファイルを作ったり外部へ送信したりする処理を調べるときも、まず手元の記録を使えます。

**`complete` なら料金を表示できたでしょうか。** [最適化の章](/how/optimization/)の `fail.ceru` で確かめます。

```sh
cerune run fail.ceru --trace failure.jsonl --diagnostic-format runtime-v1
```

`failure.jsonl` の末尾は次の 2 行です。

```text
{"schema":"trace-v1","seq":2,"event":"stop","code":"division-by-zero","node":5,"file":0,"start":53,"end":60}
{"schema":"trace-v1","event":"end","status":"complete"}
```

記録は最後まで保存されました。計算の方は `stop` が示すゼロ除算で止まり、料金の出力は空です。計算の成否を調べるには、終了コードと出力、記録された停止理由を照合します。

[記録する出来事](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/runtime/trace.rs#L11-L50)や[保存量の上限](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/observability.ja.md)も確認できます。共有するときは、記録に含まれる名前やデータを確認し、公開できる例に絞りましょう。

次は [同じ関数を 2 回呼ぶ例](/cli/trace/)で、どちらの呼出しが原因だったかを調べてみましょう。
