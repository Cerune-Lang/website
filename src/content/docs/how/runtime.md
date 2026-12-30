---
title: ランタイムの役割
description: ランタイムがプログラムに引数を渡し、メモリを確保し、標準出力に書き込むしくみを学びます。配列に必要なメモリが上限を超えたときの停止位置も確かめます。
---

## 一般的なしくみ

実行中のプログラムに、メモリの確保や入出力といった機能を提供するのが[ランタイム](/internals/components/#runtime)です。

買い物の明細を作るプログラムを例に、各処理でランタイムがどんな仕事をするかを見てみましょう。

| プログラムの処理 | ランタイムの仕事の例 |
| --- | --- |
| 商品名を受け取る | 起動時の引数をプログラムから読める形にする |
| 個数と料金を配列に記録する | 要素を置くメモリを確保し、使い終えたら解放する |
| 料金を表示する | 整数を文字に直し、標準出力に書き込む |

必要なメモリを確保できないとき、プログラムに失敗を知らせる方法は言語や処理系によって異なります。たとえば、呼び出し元で対処できるようにエラーを返す方法や、原因と位置を報告して実行を止める方法があります。

## Cerune v0.13.0 のランタイム

[実行方式](/how/execution/)で使った `price` に、商品の個数を渡します。次の例を `receipt.ceru` として UTF-8、改行 LF で保存します。こうすると、後で示す診断のバイト位置が手元のファイルと一致します。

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

### プログラム引数と標準出力

[公開版のコンパイラ](/guide/getting-started/)で、`--` の後に商品名を 4 つ並べます。[`env::arg_count()`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/env.ceru) がこの 4 件を数え、最初の `print` が個数を表示します。以下のコマンドでは、エラーが起きたときに停止位置を確認できるよう、診断形式を `runtime-v1` にそろえます。

```sh
cerune run receipt.ceru --array-heap-limit 16 --diagnostic-format runtime-v1 -- tea milk bread rice
```

`array_copy` が個数と料金を動的配列にコピーします。`receipt[0]` が個数の `4`、`receipt[1]` が料金の `14` です。標準出力には次の 2 行が出ます。

```text
4
14
```

### 配列の容量と停止位置

`--array-heap-limit` は、動的配列の要素用に[確保する領域の合計](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/runtime/array_heap.rs)にバイト単位で上限を設けます。この配列には 8 バイトの `i64` が 2 個入るので、ちょうど 16 バイトが必要です。

まず、上限を 16 バイトに保ったまま、`run` を `run-vm` に変えて仮想マシンで実行します。

```sh
cerune run-vm receipt.ceru --array-heap-limit 16 --diagnostic-format runtime-v1 -- tea milk bread rice
```

VM でも `4` と `14` が表示されます。次に、上限だけを 15 バイトに下げます。

```sh
cerune run-vm receipt.ceru --array-heap-limit 15 --diagnostic-format runtime-v1 -- tea milk bread rice
```

標準出力には先に表示した `4` が残ります。`array_copy` で上限を超えたため、処理は 2 回目の `print` の手前で止まり、標準エラー出力に次の診断が出ます。

```text
cerune: runtime-v1 code=allocation-limit-exceeded node=118 file=1 bytes=147..180
```

`bytes=147..180` はファイルの先頭を 0 として、バイト位置 147 から 180 の直前までを指します。該当するのは `array_copy([units, price(units)])` です。

次の[可観測性と実行記録](/how/observation/)では、関数を呼んだ位置や値を返した位置を記録から調べます。
