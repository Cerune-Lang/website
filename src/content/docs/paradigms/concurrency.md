---
title: 並行処理と並列処理
description: 計測値を待つ間の画面操作を考え、5 個の荷物の重さを CPU のワーカー数を変えて判定します。
sidebar:
  label: 並行処理と並列処理
---

倉庫の端末が、はかりから重さを受け取ります。次の値を待つ間にも、担当者は一覧で荷物を選び、ラベルを印刷します。5 個分がそろったら、どれが 500 g を超えるかをまとめて調べます。

| 着目すること | 考え方 | この例で確かめること |
| --- | --- | --- |
| 複数の仕事を少しずつ進める | 並行処理 | 次の受信を待つ間も、画面の操作を受け付けられるか |
| 独立した計算を同時に実行する | 並列処理 | 複数のワーカーが判定しても、結果を元の順に読めるか |

## 並行処理で受信を待つ

例えば、はかりが TCP で測定値を送るとします。Cerune v0.13.0 では、接続後に `std:net::tcp::task` の `receive` で受信を始め、受付番号を保存できます。画面のタイマーが動くたびに `poll` にその番号を渡して、結果を調べます。

| `poll` の結果の例 | 画面側の動作 |
| --- | --- |
| `Pending` | 次の入力を受け付け、次回のタイマーでまた調べる |
| `Ready` | 受信結果を一度受け取り、通信の成否と受け取ったバイト数を調べる |
| `Cancelled` | 取消までに届いたバイト数を確認する |

待っている間に選択行が変わっても、受信した重さを元の行に表示できるように、受付番号と一緒に荷物番号も保存しておきます。[非同期の送受信を試す例](/reference/io/#応答を待つ間も入力を受け取る)では、手元で通信相手を起動して受付番号から受信結果を取り出せます。

## 並列処理のために 1 個分の計算を取り出す

[個数を更新するループ](/paradigms/overview/)では、次の個数を求めるために直前の個数が必要です。一方、550 g が基準を超えるかは、その前の荷物の重さに関係なく決まります。そこで、荷物 1 個に対して 1 か 0 を返す関数 `mark` を用意します。重さと判定結果には、v0.13.0 の `compute` で扱える 32 ビット整数 `i32` を使います。

```cerune title="style_workers.ceru"
fn mark(grams: i32) -> i32 {
    if grams > 500 {
        return 1;
    }
    return 0;
}

weights: [i32; 5] = [500, 550, 700, 480, 550];
mut total: i32 = 0;
for (grams: i32 in borrow weights) {
    total = total + mark(grams);
}
print(total);
```

```sh
cerune run style_workers.ceru
```

```text
3
```

`run` はループの中で 1 個ずつ判定して、合計を表示します。同じ `mark` を `compute` で呼ぶために、次の JSON を `style_workers.ceru` と同じフォルダーに保存してください。外側の配列に引数の数だけ列を並べます。ここでは `grams` の 1 列です。

```json title="style_workers.json"
[[500, 550, 700, 480, 550]]
```

```sh
cerune compute style_workers.ceru --function mark --input style_workers.json --workers 1
cerune compute style_workers.ceru --function mark --input style_workers.json --workers 2
```

```text
[0,1,1,0,1]
[0,1,1,0,1]
```

`compute` は指定した関数を各位置で実行し、結果を入力と同じ位置に返します。CPU のワーカー数を 1 から 2 に増やしても、先頭は 500 g に対応する 0 です。どちらの行も 1 が 3 個あり、合計は `run` の結果と一致します。

## 出力から確かめられること

この 2 行で分かるのは、判定結果とその並びです。所要時間を比べるには、各コマンドの末尾に `--observe` と毎回新しいフォルダー名を指定します。`compute.json` の `workers` はワーカー数、`lanes` は判定した要素数、`cpu_ns` は CPU での計算時間（ナノ秒）です。荷物が 5 個だけなら、ワーカーを動かす準備の時間も影響します。

v0.13.0 で `mark` の本体を `return if grams > 500 { 1 } else { 0 };` に替えると、`run` の結果は同じ 3 ですが、`compute` は `unsupported compute operation` と報告します。この例では `if` 文で各場合の戻り値を書いています。[色の計算](/guide/compute/)では、同じ位置の値を 2 列から読み、[GPU 向けの命令](/internals/components/#gpu)も調べられます。
