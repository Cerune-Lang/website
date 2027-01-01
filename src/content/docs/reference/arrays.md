---
title: 配列
description: 固定長配列と動的配列の型、コピーと借用、要素の更新、反復、容量と上限。
---

**配列**は、同じ型 `T` の要素を順に並べた値です。添字は `i64` 型で、先頭を 0 と数えます。**固定長配列** `[T; N]` は型に長さ `N` を含み、**動的配列** `[T]` は実行時に長さが決まります。

## 固定長配列

長さ `N` には、1 以上 `i64::MAX` 以下の整数リテラルか整数定数の名前を指定します。型検査では、配列リテラルの要素の型と個数が宣言に合うかを確かめます。

たとえば `[i64; 3]` は `i64` の要素を 3 個持ちます。`[i64; 2]` とは長さが違うため、異なる型です。

```cerune
values: [i64; 3] = [10, 20, 30];
print(values[1]);      // 20
print(array_len(values)); // 3
```

## 動的配列

動的配列は空の状態からも使えます。配列リテラル `[10, 20, 30]` は固定長なので、動的配列を作るには `array_copy` で要素をコピーします。

```cerune
values: [i64] = array_copy([10, 20, 30]);
print(array_len(values)); // 3
```

| 操作 | 説明 |
| --- | --- |
| `array_copy(values)` | 固定長・動的配列から独立した動的配列を作る |
| `array_copy_range(values, start, end)` | 半開区間 `[start, end)` をコピーする |
| `array_repeat::<T>(value, count)` | `value` の独立したコピーを `count` 個持つ配列を作る |
| `array_len(values)` | 最外側の要素数を `i64` で返す |

`array_copy_range` の開始・終了位置は `i64` で、`0 <= start <= end <= length` を満たす必要があります。開始と終了が等しいと、結果は空です。公開版 v0.13.0 では、たとえば `array_copy_range([1], 0, 0)` で空の配列を作れます。[v0.14.0 開発版](/examples/preview/)では `array_empty::<i64>()` と書いて、要素の型だけを指定できます。

`array_repeat` は型引数を明示し、個数には非負の `i64` を指定します。負の値を渡すと実行時に停止します。個数が 0 でも引数の式は評価されます。

## コピーと要素の更新

配列の代入では、入れ子の配列も含めて要素をコピーします。要素を更新するには `mut` で変数を宣言します。動的配列の変数には、要素の型が同じで長さの違う配列も再代入できます。

```cerune
mut values: [i64] = array_copy([10, 20, 30]);
saved: [i64] = values;
values[1] = 99;

print(values); // [10, 99, 30]
print(saved);  // [10, 20, 30]
```

ここで `values[1]` を変更しても、`saved[1]` にはコピーした時点の値 `20` が残ります。元の配列を読み取るだけでよい場合は、[借用](/types/ownership/)を使うとコピーを省けます。

固定長・動的配列とも、負の添字や範囲外参照は実行時に停止します。入れ子の要素代入では、各添字を順に評価・検査し、すべて成功してから右辺を評価します。

## 配列の反復

`for … in values` は開始時に配列の式を一度評価し、コピーした要素を先頭から順に読みます。ループの中で元の配列を更新しても、反復には開始時の値を使います。`in borrow values` は元の配列を直接読みます。この場合、元の配列を更新できるのはループが終わってからです。

```cerune
values: [i64; 3] = [4, 7, 9];
for (value: infer in values) {
    print(value);
}
```

添字と値を一緒に受け取るには `for (index: i64, value: infer in values)` と書きます。

`array_len` は入れ子の配列の最も外側にある要素の数を返します。文字列のバイト数を調べる関数は `byte_len` です。

## 追加と容量

動的配列の**長さ**は現在の要素数、**容量**は空きを含めて確保した枠の数です。`array_append(values, item)` は末尾に 1 要素を加えた独立した配列を返します。

`mut` の動的配列では、`array_reserve(values, total)` で容量を少なくとも `total` 枠まで広げ、長さと要素を保てます。`array_try_push(values, item)` は `item` を一度評価し、空きがあれば末尾に追加して `true` を返します。満杯のときは配列をそのままにして `false` を返します。

```sh
cerune run examples/dynamic_arrays/reserve_retry.ceru
```

[この例](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/dynamic_arrays/reserve_retry.ceru)の初期値は `[10]` です。容量が足りないため `array_try_push` は `false` を返します。`array_reserve(values, 3)` の後に再試行すると `true` になり、値は `[10, 20]`、容量は3になります。先に保存したコピーは `[10]` のままです。

## スライスと読み取り専用の借用

**スライス**は配列の一部分を指します。`borrow values[start .. end]` を渡すと、呼び出された関数は `start` から `end` の手前までを直接読めます。バイト列なら引数を `borrow bytes: [u8]` と宣言します。呼び出し後も値を保持するには `array_copy` でコピーを作ります。

[field_slice.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/dynamic_arrays/field_slice.ceru) の `total(borrow packet.body.bytes[2 .. 4])` は、`00 FF 0D 0A` のうち末尾の2バイトをコピーせずに読みます。添字2を含み、4の手前で終わります。合計は 13 + 10 = 23 です。

v0.14.0 開発版では、[`Packet` 全体を借りる関数](/reference/product-types/#名前付き積型の借用)も書けます。引数を `borrow packet: Packet` と宣言し、呼び出し側で `borrow packet` を渡すと、関数は元の `packet.body.bytes` を直接読めます。

## スライス内の検索位置

`std:bytes` の `find` は、渡された範囲の先頭を 0 と数え、最初に一致した位置を返します。`starts_with` はその先頭で一致するかを調べます。

```cerune
import "std:bytes" as scan;
data: [u8; 4] = [65u8, 0u8, 13u8, 10u8];
lf: [u8; 1] = [10u8];
print(scan::find(borrow data[1 .. 4], borrow lf));
print(scan::starts_with(borrow data[1 .. 4], borrow lf));
```

```text
data          41  00  0D  0A
index          0   1   2   3
data[1 .. 4]      00  0D  0A
index              0   1   2
```

検索は NUL から始まります。LF の位置は元の配列で3、渡した範囲で2です。出力は `Some{value: 2}` と `false` です。

## 整列済み配列の検索と待ち行列

[コレクションの標準モジュール](/reference/collections/)には、配列の順序を利用する関数があります。`equal_range` は昇順のキーから指定した値と等しい範囲を探します。先入れ先出しの待ち行列では、`plan_push` と `plan_pop` で次に書く位置と最も古い要素の位置を求めます。

[v0.13.0 のソース](/guide/getting-started/#本体のサンプル)から2つの例を実行します。

```sh
cerune run examples/ordered_lookup.ceru
cerune run examples/packet_fifo.ceru
```

[配送記録の例](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ordered_lookup.ceru)では、昇順の時刻 `[9, 10, 10, 10, 12, 14]` から 10 分の記録を探します。`std:collections::ordered` の `equal_range` が返す `(1, 4)` は、添字 1 から 4 の手前までです。同じ範囲の荷物の重さを足すと 4 + 3 + 8 = 15 kg です。11 分の記録はないため `(4, 4)` と空の範囲になります。

[パケットを受け付けた順に届ける例](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/packet_fifo.ceru)では、2件分の配列にパケットの添字を保存します。`std:collections::fifo` の `plan_push` が `Full` を返すと、`plan_pop` で先頭の位置を調べ、7番を届けてから9番の追加をやり直します。出力の `(7, 2)`、`(8, 1)`、`(9, 3)` は番号と本文のバイト数です。

## 動的配列のメモリ使用量と上限

- 動的配列の要素を格納する領域には、予約した空きも含めて既定で合計 64 MiB の上限があります。`--array-heap-limit <bytes>` で指定できます。
- コピー中は元の配列とコピー先の領域を同時に使います。[動的配列を返す例](/paradigms/compare/)で、コピー中に必要な容量を確かめられます。
- LLVM や QBE でコードを生成する場合は、出力先に応じて `--target` の指定や外部ツールが必要です。

## サンプルと一次資料

Cerune 本体のリポジトリには、次の実行例があります。

- [array_iteration.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/array_iteration.ceru) — 固定長配列の反復とコピー
- [array_length.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/array_length.ceru) — 要素数と入れ子配列
- [constant_array_lengths.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/constant_array_lengths.ceru) — 定数による配列長
- [dynamic_arrays/copy.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/dynamic_arrays/copy.ceru) — 動的配列のコピー・更新・範囲指定
- [dynamic_arrays/repeat.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/dynamic_arrays/repeat.ceru) — 指定個数による配列生成
- [動的配列のサンプル一覧](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/dynamic_arrays/README.md)

このページは要約です。正確な評価順、所有、添字の範囲検査、停止条件は[言語リファレンス](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.ja.md)と[動的配列の設計](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/owned-arrays.ja.md)を参照してください。
