---
title: 定数と const fn
description: コンパイル時に定数を計算し、固定長配列の要素数や時間の換算に使います。
---

`const` はコンパイル時に値が決まる定数です。ファイルの最上位に名前、型、初期値を書きます。実行中に受け取った値に名前を付けるときは[変数の宣言](/reference/variables/)を使います。

## 定数関数と固定長配列の要素数

`const fn` は、定数の初期値を計算するときにも、実行時の引数で呼び出すときにも使える関数です。固定長配列の要素数には、どの整数型の定数でも、値が 1 以上で `i64::MAX` 以下なら使えます。

`const fn` では、四則演算、条件分岐、ループ、ほかの `const fn` の呼び出しを使えます。ファイルの読み書きや `print` は実行時の処理に書きます。コンパイラは使っていない定数も検査し、計算中にゼロで割ると、その式の位置を知らせます。

用紙1枚にラベルを4枚ずつ印刷します。ラベルが9枚なら、最初の2枚に4枚ずつ、3枚目に残りの1枚を印刷します。

```cerune title="labels.ceru"
const PER_SHEET: i64 = 4;

const fn sheets(labels: i64) -> i64 {
    full: = labels / PER_SHEET;
    return if labels % PER_SHEET == 0 { full } else { full + 1 };
}

const SHEETS: i64 = sheets(9);
per_sheet: [i64; SHEETS] = [4, 4, 1];
print(per_sheet);
print(sheets(8));
```

コンパイラは `sheets(9)` を計算し、`SHEETS` を `3` に決めます。そこで `[i64; SHEETS]` は要素が3つの[固定長配列](/reference/arrays/)になります。出力は `[4, 4, 1]` です。実行時にも同じ関数を呼べるので、8枚で試すと次の行に `2` と出ます。

## 標準モジュールの定数と単位換算

モジュールが公開する定数は、読み込んだときの別名に `::` と定数名を続けて参照します。次の式では、秒数を求める掛け算をコンパイル時に行います。

```cerune title="timer.ceru"
import "std:time::units" as units;

const BREAK_SECONDS: i64 = 5 * units::SECONDS_PER_MINUTE;
print(BREAK_SECONDS);
```

`SECONDS_PER_MINUTE` は 60 です。5分を秒に換算して `300` と表示します。自分のファイルから定数や関数を公開するには `pub const` や `pub const fn` を使います。

## 計算済みの値と実行時の照合

[v0.13.0 のソース](/guide/getting-started/#本体のサンプル)で[送信サイズの例](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/packet_sizes.ceru)を実行します。

```sh
cerune run examples/packet_sizes.ceru
cerune emit-ir examples/packet_sizes.ceru
```

データが 0〜3 バイトのとき、2バイトのヘッダーを足して4バイト単位に切り上げると `[4, 4, 4, 8]` です。実行時に全件を計算し直し、定数 `TABLE` と一致すると `true` と表示します。`emit-ir` の出力では `TABLE` を検索して、計算済みの値を読めます。

[定数で使える型と計算量の上限](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/constants.ja.md) · [標準モジュールの定数一覧](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.ja.md#標準モジュールの定数)
