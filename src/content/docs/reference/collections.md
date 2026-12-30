---
title: 配列の検索・並べ替え・待ち行列
description: Cerune v0.13.0 の std:collections から、値や添字を探す関数、表の行を読む順番を決める関数、待ち行列に使う関数を選びます。
---

`std:collections` とその下のモジュールは、配列の要素を検索したり、元の配列を保ったまま読む順番を決めたりするための関数を提供します。必要な結果が値、添字、範囲のどれかで使う関数を選びます。

## 検索範囲と戻り値

Cerune v0.13.0 では、[配列やその一部](/reference/arrays/)を `borrow` で渡せます。返ってくる添字は `i64` で、**渡した範囲の先頭が 0** です。

| 欲しい結果 | 読み込むモジュール | 関数 |
| --- | --- | --- |
| 指定した添字の値 | `std:collections` | `get` |
| 値が一致する最初の添字 | `std:collections` | `position` |
| 条件を満たす最初または最後の添字 | `std:collections::search` | `position_if`、`rposition_if` |
| 条件を満たす全件の添字（入力順） | `std:collections::select` | `positions_if` |
| 連続した要素が最初に一致する範囲 | `std:collections::search` | `find_range` |
| 昇順の整数列で、指定値以上になる最初の位置 | `std:collections` | `lower_bound` |
| 昇順の整数列で、指定値が並ぶ範囲 | `std:collections::ordered` | `equal_range` |
| 並べ替えた順に元の行を読むための添字 | `std:collections::sort` | `stable_indices_by` |
| 待ち行列の初期状態と、次に書く位置・読む位置 | `std:collections::fifo` | `start`、`plan_push`、`plan_pop` |

`get` は指定した添字の値を [`Some`](/reference/results/) で返します。添字が負か、渡した範囲の長さ以上なら `None` です。`position`、`position_if`、`rposition_if`、`find_range` も、一致があれば `Some`、なければ `None` を返します。

[条件を関数で渡す例](/examples/recipes/)では、`position_if` は先頭から、`rposition_if` は末尾から調べ、最初の一致で止まります。`positions_if` は各要素を 1 回ずつ調べ、一致が 0 件なら `[]` を返します。空の入力では判定の呼び出しは 0 回です。判定中にゼロ除算が起きると、その式で実行が停止します。

## 安定ソートと添字の並べ替え

**安定ソート**は、比較で同じ順位になる要素どうしの順序を保ちます。`stable_indices_by` に渡す比較関数は、左の要素を右より先に置くときに `true` を返します。`stable_indices_by` は並べ替えた順に元の配列を読むための添字を返します。同じ添字で複数の列を読めば、列どうしの対応を保てます。

各例を表示されたファイル名で保存します。最初の例は `cerune run departures.ceru` で実行できます。`stops[i]` が行き先、`minutes[i]` が出発までの分数です。

```cerune title="departures.ceru"
import "std:collections" as items;
import "std:collections::sort" as sort;

fn earlier(a: i64, b: i64) -> bool {
    return a < b;
}

stops: = ["Park", "Pier", "Park", "Hill"];
minutes: [i64; 4] = [8, 3, 4, 3];
print(items::position(borrow stops, "Park"));
print(items::get(borrow stops, 4));

order: = sort::stable_indices_by(borrow minutes, fn earlier);
print(order);
for (i: in borrow order) {
    print((minutes[i], stops[i]));
}
```

```text
Some{value: 0}
None{}
[1, 3, 2, 0]
(3, "Pier")
(3, "Hill")
(4, "Park")
(8, "Park")
```

`Park` は 2 件あり、`position` は最初の行の添字 0 を返します。添字 4 は表の外です。読む順番を表す添字は `[1, 3, 2, 0]` です。同じ分数の 2 行を `earlier` で比べると、どちらを先に渡しても `false` です。3 分後の 2 件は元の順に `Pier`、`Hill` と並びます。

## 二分探索と一致する範囲

昇順の整数列では、二分探索で中央の値と比べるたびに候補をほぼ半分に絞れます。`lower_bound` は指定値以上になる最初の位置を返します。`equal_range` は一致する範囲を `(first, limit)` で返し、件数は `limit - first` で求められます。一致がなければ、どちらの位置もその値の挿入位置です。

昇順の整数列 `[3, 3, 4, 8]` で 3 を探すと `lower_bound` は 0、`equal_range` は `(0, 2)` を返します。5 を挿入する位置は 3 なので、5 の範囲は `(3, 3)` です。全要素より大きい値の挿入位置は配列の長さです。空の配列では、挿入位置は 0、範囲は `(0, 0)` です。

倉庫 11 と 12 はどちらも在庫の増減が合計 0 個です。入出庫の記録があるのはどちらでしょうか。[公開版 v0.13.0 のサンプル](/guide/getting-started/#本体のサンプル)を取得して、[入出庫の記録を調べる例](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/lookup_field.ceru)を実行します。

```sh
cerune run examples/lookup_field.ceru
```

倉庫番号の列は昇順の `[4, 10, 10, 10, 12, 12]`、入出庫の列は `[1, 4, -3, 8, 2, -2]` です。`ordered::equal_range(borrow ids, key)` が返す `first` から `limit` の手前までの増減を足します。

| 倉庫 | 一致する範囲 | 入出庫（個） | 件数 `rows` | 合計 `net` |
| --- | --- | --- | ---: | ---: |
| 10 | `(1, 4)` | `4, -3, 8` | 3 | 9 |
| 11 | `(4, 4)` | 記録なし | 0 | 0 |
| 12 | `(4, 6)` | `2, -2` | 2 | 0 |

倉庫 12 には 2 個届き、2 個出ていきました。出力のうち、倉庫番号を読み取れた 3 行が表に対応します。`invalid format` は「未定」、`out of range` は `u64` に収まらない番号を指します。

[開発版の辞書と集合](/reference/development/#辞書と集合)では、番号ごとに集計を保存して、記録の有無や件数を調べられます。

[配達時刻の作例](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ordered_lookup.ceru)では、時刻の列 `[9, 10, 10, 10, 12, 14]` から 10 分に届いた 3 件を選んで重さを合計します。

名前順に並べたレコードを文字列で検索するには、[v0.14.0 開発版の `equal_range_by` の例](/examples/preview/#比較関数を使った二分探索)をご覧ください。

## 連続する要素列の検索

`find_range` は、指定した要素が連続して並ぶ最初の範囲を `Some` に入れて返します。`(開始位置, 終了位置)` の終了位置は最後に一致した要素の次です。`(1, 3)` なら添字 1 と 2 が一致しています。

```cerune title="pattern.ceru"
import "std:collections::search" as search;

data: [i64; 6] = [9, 4, 2, 4, 2, 7];
key: [i64; 2] = [4, 2];
print(search::find_range(borrow data, borrow key));
print(search::find_range(borrow data[3 .. 6], borrow key));
print(search::find_range(borrow data[4 .. 6], borrow key));
print(search::find_range(borrow data[0 .. 0], borrow key[0 .. 0]));
```

```text
Some{value: (1, 3)}
Some{value: (0, 2)}
None{}
Some{value: (0, 0)}
```

2 回目の検索では、元の添字 3 から始まる `[4, 2, 7]` を借ります。その先頭で一致するので、結果は `(0, 2)` です。探す列が空なら、先頭の `(0, 0)` で一致します。最後の行では入力も空で、結果は同じです。

## 先入れ先出しの待ち行列

**先入れ先出し**（FIFO）の待ち行列では、先に追加した値から取り出します。`plan_push` と `plan_pop` は読み書きする位置と次の状態を計算します。配列を用意してその位置の値を読み書きするのは呼び出し側です。

`fifo::start` は空の待ち行列の状態を返します。借りた範囲の長さが容量になり、追加と取り出しには同じ範囲を使います。次の例では、番号 17 を 1 件分の配列に入れて取り出します。

```cerune title="queue.ceru"
import "std:collections::fifo" as fifo;

fn main() -> void {
    mut slots: [i64; 1] = [0];
    start: = fifo::start(borrow slots);
    print(fifo::plan_pop(borrow slots, start));

    fifo::Push::Ready { index: at, next: one } =
        fifo::plan_push(borrow slots, start) else { return; };
    slots[at] = 17;
    print(fifo::plan_push(borrow slots, one));

    fifo::Pop::Ready { index: first, next: done } =
        fifo::plan_pop(borrow slots, one) else { return; };
    print(slots[first]);
    print(done.len);
}
```

```text
Empty{}
Full{}
17
0
```

`Ready` の `index` が配列の読み書きに使う添字です。読み書きが済んだら、次の操作に `next` を渡します。取り出した後も配列には 17 が残り、待ち件数 `done.len` は 0 になります。

空のときの取り出しは `Empty`、満杯のときの追加は `Full` です。`Cursor` が記録した容量と渡した範囲の長さが違うときや、先頭位置・件数が範囲外のときは `Invalid` を返します。[パケットの配信例](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/packet_fifo.ceru)では、満杯になると先頭の 1 件を届けてから追加をやり直します。

[標準ライブラリの使い方と実行例](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/standard-library.ja.md)
