---
title: 可観測性と実行記録
description: 実行記録とソースコードを照らし合わせて、関数を呼び出した行、値を返した行、実行が止まった行を特定します。
---

## 一般的なしくみ

出力や記録を手がかりに、プログラムの内部で起きたことをどこまで確かめられるかを**可観測性**と呼びます。

実行中に起きた出来事を順に記録したものを[トレース](/internals/components/#trace)と呼びます。例えば、関数を呼び出すたびに関数名と呼び出し位置を記録すると、実行後に呼び出しの順番をたどれます。[GDB のトレースポイント](https://sourceware.org/gdb/current/onlinedocs/gdb.html/Tracepoints.html)も、指定した位置でデータを集め、後から調べるための機能です。

## Cerune における実行記録とソースコードの対応

次のプログラムが表示する料金は `14` です。実行記録から、この金額を計算した関数と、その関数を呼び出した行を探してみましょう。

```cerune title="price.ceru"
fn price(units: i64) -> i64 {
    return 2 + units * 3;
}

print(price(4));
```

Cerune v0.13.0 で、記録の有無によって出力が変わるかを調べます。記録先には[新しいファイル名](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/runtime/trace/file.rs#L479)を使います。この例は同じ数値から料金を求めるだけなので、繰り返し実行して比較できます。

```sh
cerune run price.ceru
cerune run price.ceru --trace price.jsonl
```

どちらも `14` を表示します。`price.ceru` の改行を LF にそろえると、`price.jsonl` には次の 3 行が残ります。1 行が 1 件の記録です。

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

`file` はファイル番号、`start` と `end` は先頭を 0 とした UTF-8 のバイト位置です。`65` から `73` の直前までを読むと `price(4)` です。改行や空白の違いで位置は変わります。`node` に入る[式や文の番号（NodeId）](/internals/components/#node-id)はコンパイルごとに決まります。実行に使ったソースも一緒に保管しましょう。

[中間表現](/how/ir/)と照合するには、同じファイルで次のコマンドを実行します。

```sh
cerune emit-ir price.ceru
```

```text
#6 print.i64 #7 call %price@0(#8 4i64):i64
```

記録の `node=7` が指すのは `#7 call` です。外側の `#6 print.i64` は、関数が返した値を受け取って表示します。

## 実行記録の再確認

```sh
cerune debug-trace price.jsonl --event 1
```

[`debug-trace`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/debug_trace.rs) は保存済みの記録を読み取ります。`event` は指定した出来事、`calls` は、その時点で呼び出されてからまだ戻っていない関数の並びです。この並びを**呼び出しスタック**と呼びます。ファイルの作成や外部への送信を伴うプログラムでも、実行時の記録があれば、同じ操作を繰り返さずに調べられます。

## 記録の完了とプログラムの停止

`complete` は何を表すのでしょうか。[定数畳み込みの例](/how/optimization/)にある `fail.ceru` のうち、`return 2 + units * (1 / 0);` と書いた版を使います。

```sh
cerune run fail.ceru --trace failure.jsonl --diagnostic-format runtime-v1
```

`failure.jsonl` の末尾は次の 2 行です。

```text
{"schema":"trace-v1","seq":2,"event":"stop","code":"division-by-zero","node":5,"file":0,"start":53,"end":60}
{"schema":"trace-v1","event":"end","status":"complete"}
```

`end` の `complete` は、記録を最後まで保存できたことを示します。その直前の `stop` から、計算はゼロ除算で止まり、料金を表示するところまで進まなかったと分かります。計算の成否を調べるには、終了コードと出力、記録された停止理由を照合します。

[記録する出来事](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/runtime/trace.rs#L11-L50)や[保存量の上限](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/observability.ja.md)も確認できます。共有するときは、記録に含まれる名前やデータを確認し、公開できる例に絞りましょう。

[同じ関数を 2 回呼ぶ例](/cli/trace/)では、どちらの呼び出しで止まったかを調べられます。

続く[実行結果の検証](/how/verification/)では、同じプログラムを 4 通りの方法で実行し、出力と停止理由、ソースコード上の位置を比べます。
