---
title: 停止した式を追う
description: 保存した記録から、2回呼ばれた関数のどちらで計算が止まったかを確かめます。
---

同じ式で割り算を2回行います。最初の計算は成功し、次の計算では箱の数がゼロになります。どちらの呼出しが停止につながったか、v0.13.0 の実行記録から調べてみましょう。

## 出力と停止理由を記録する

新しい作業フォルダーに `batches.ceru` を保存します。`--trace` にはまだ存在しないファイル名を指定します。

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

標準エラー出力には、割り算の式を指す診断が出ます。ここで終了コードが 1 になるのが、この例の想定結果です。

```text
cerune: runtime-v1 code=division-by-zero node=1 bytes=55..68
```

位置はファイルの先頭を 0 とした UTF-8 のバイト数です。改行が LF なら55から68の手前まで、CRLF なら56から69の手前までが `items / boxes` に当たります。どの呼出しでここに来たのかは、次の手順で確かめます。

## 記録から呼出し元に戻る

```sh
cerune debug-trace batches.jsonl
cerune debug-trace batches.jsonl --event 3
```

最初のコマンドは最後に記録したイベントを JSON で返します。`event.code` は `division-by-zero` で、`calls` に 3番目のイベントで呼び出した `per_box` が残っています。2つ目のコマンドでそのイベントを選べます。

| `seq` | `event.event` | 実行したこと |
| ---: | --- | --- |
| 1 | `call` | `per_box(12, 3)` を呼ぶ |
| 2 | `return` | 4 を返す |
| 3 | `call` | `per_box(8, 0)` を呼ぶ |
| 4 | `stop` | `items / boxes` で停止する |

3番目の `event.start` と `event.end` は LF なら 102 と 115 です。この範囲を読むと、ゼロを渡したのが2回目の呼出しだと分かります。表には呼出し、復帰、停止が並びます。実際に表示した値は標準出力で確認できます。

`recording: "complete"` は記録を書き終えたことを示します。今回のプログラムは途中で止まっています。`debug-trace` は保存した記録を読むので、繰り返し確認するたびにプログラムを動かす必要はありません。

## 同じソースをほかの経路で調べる

この例は入力や外部接続を使わないので、個別に実行して比較できます。各コマンドは1行ずつ実行します。

```sh
cerune run-mir batches.ceru --diagnostic-format runtime-v1 --trace mir.jsonl
cerune run-mir batches.ceru --ssa --diagnostic-format runtime-v1 --trace ssa.jsonl
cerune run-vm batches.ceru --diagnostic-format runtime-v1 --trace vm.jsonl
```

いずれも `4` を出力し、同じ式で止まります。次に `per_box(8, 0)` を `per_box(8, 2)` に直して `cerune run batches.ceru` を試してください。`4`、`4`、`done` が順に表示されます。元の `batches.jsonl` を読み返す際は、位置を照合するために変更前のソースも手元に置きます。

[記録できる操作と上限](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/observability.ja.md) · [計算の途中で失敗を受け取る](/reference/results/) · [コンパイルの過程を調べる](/internals/overview/)
