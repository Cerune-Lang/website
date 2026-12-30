---
title: 実行トレースと停止診断
description: 関数呼び出しや分岐を記録し、実行が止まった式と呼び出し元をイベント番号とソースの位置から特定します。
---

**実行トレース**は、関数の呼び出しや分岐など、実行中に起きたことを順に記録したものです。**停止診断**は、実行が止まった理由とソースの位置を示します。同じ式を何度も実行する場合は、トレースと診断を照らし合わせると、どの呼び出しで止まったかが分かります。

## イベントとソースの位置

公開版 v0.13.0 では、`--trace` に新しいファイル名を指定すると、[イベントを JSON Lines 形式で保存](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/observability.ja.md)できます。各行に一つのイベントを記録し、最後の行に記録の完了状態を残します。

- `seq` は 1 から始まる通し番号です。`call` は関数の呼び出し、`branch` は条件分岐の選択、`return` は関数からの復帰、`stop` は実行の停止を表します。
- `file` がソースの番号です。`start` と `end` はファイルの先頭を 0 とした UTF-8 のバイト位置で、`start` から `end` の手前までを指します。位置を照合できるよう、実行したときのソースを改行も含めて残します。
- `debug-trace` は保存した記録を読み、指定したイベントとその時点の関数呼び出しを表示します。同じ記録を何度でも調べられます。

## 実行の記録例

合計の個数を箱の数で割る関数 `per_box` を 2 回呼び出します。新しい作業フォルダーに `batches.ceru` を保存し、`--diagnostic-format runtime-v1` で停止理由と位置を出力します。

```cerune title="batches.ceru"
fn per_box(items: i64, boxes: i64) -> i64 {
    return items / boxes;
}

print(per_box(12, 3));
print(per_box(8, 0));
print("done");
```

```sh
cerune run batches.ceru --diagnostic-format runtime-v1 --trace batches.jsonl
```

最初の計算結果が標準出力に残ります。

```text
4
```

標準エラー出力には、ゼロ除算を起こした式の位置が出ます。この例の終了コードは 1 です。

```text
cerune: runtime-v1 code=division-by-zero node=1 bytes=55..68
```

`items / boxes` に当たる範囲は、改行が LF なら `55..68`、CRLF なら `56..69` です。

### 停止位置と呼び出し元

```sh
cerune debug-trace batches.jsonl
cerune debug-trace batches.jsonl --event 3
```

番号を省くと、`debug-trace` は `stop` があればそのイベントを、ほかの場合は最後のイベントを選んで JSON で返します。この例では `event.code` が `division-by-zero` で、`calls` に 3 番目のイベントで呼び出した `per_box` が残っています。`--event 3` でこの呼び出しを選べます。

| `seq` | `event.event` | 実行したこと |
| ---: | --- | --- |
| 1 | `call` | `per_box(12, 3)` を呼ぶ |
| 2 | `return` | 4 を返す |
| 3 | `call` | `per_box(8, 0)` を呼ぶ |
| 4 | `stop` | `items / boxes` で停止する |

改行が LF なら、3 番目の `event.start` は 102、`event.end` は 115 です。この範囲を読むと、2 回目の呼び出しがゼロを渡したと分かります。`recording: "complete"` は停止までの記録をすべて書き終えたことを示します。

### 実行方法ごとの照合

次のコマンドは、それぞれ同じソースを実行して新しい記録を作ります。1 行ずつ実行します。

```sh
cerune run-mir batches.ceru --diagnostic-format runtime-v1 --trace mir.jsonl
cerune run-mir batches.ceru --ssa --diagnostic-format runtime-v1 --trace ssa.jsonl
cerune run-vm batches.ceru --diagnostic-format runtime-v1 --trace vm.jsonl
```

いずれも `4` を表示し、同じ式で止まります。`per_box(8, 0)` を `per_box(8, 2)` に直して `cerune run batches.ceru` を実行すると、`4`、`4`、`done` が順に表示されます。
