---
title: 配列の検索・並べ替え・待ち行列
description: Cerune v0.13.0 の配列の検索・並べ替え・待ち行列と、v0.14.0 開発版での行の借用、ハッシュ索引を使った在庫検索、ビット集合による探索、Arena の型付き ID を説明します。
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

[開発版の辞書と集合](/reference/development/#辞書と集合)では、番号ごとに集計を保存して、記録の有無や件数を調べられます。棚卸の結果から最新の在庫を引くには、[ハッシュ索引の例](#ハッシュ索引とキーの照合)を試せます。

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

v0.14.0 開発版の[両端キュー](/reference/development/#両端キュー)では、同じ `Cursor` を使って先頭への追加や末尾からの取り出しもできます。

[標準ライブラリの使い方と実行例](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/standard-library.ja.md)

## 検索時の行の借用とコピー

**v0.14.0 開発版**で、品物が 3 個以上入った最初の荷物を探します。荷物 1 件を `Parcel` の 1 行で表し、品物ごとの重さを `weights` に入れます。[開発版の実行手順](/examples/preview/#ソースから開発版を実行する)に沿って、`find_parcel.ceru` を `Cargo.toml` と同じ場所に保存します。

```cerune title="find_parcel.ceru"
type Parcel { weights: [i64] }

fn at_least_three(borrow parcel: Parcel) -> bool {
    return array_len(parcel.weights) >= 3;
}

fn find<T: Record>(borrow rows: [T], test: fn(borrow T) -> bool) -> i64 {
    mut i: i64 = 0;
    while i < array_len(rows) {
        if invoke(test, borrow rows[i]) { return i; }
        i = i + 1;
    }
    return -1;
}

parcels: = [
    Parcel { weights: array_copy([500]) },
    Parcel { weights: array_copy([300, 200, 400]) },
];
print(find(borrow parcels, fn at_least_three));
```

```sh
cargo run --locked --bin cerune -- run find_parcel.ceru
```

```text
1
```

`find` の引数 `test` は、[1 行を借りて判定する関数値](/reference/development/#引数を借りる関数値)です。ここでは `T` が `Parcel` なので、`borrow rows[i]` で `at_least_three` に荷物を 1 件ずつ渡せます。2 件目の `weights` に重さが 3 件あるので、`find` は添字 `1` を返します。条件を `>= 4` に変えると、該当する荷物がなくなり、`-1` が返ります。

判定する関数がスライスを受け取る場合は、`test` の型を `fn(borrow [T]) -> bool` にして、`borrow rows[i .. i + 1]` で 1 行分を渡せます。引数を `borrow part: [Parcel]` とすると、`part[0].weights` で同じ荷物の重さを読めます。

### 配列に必要な容量

実行コマンドの末尾に `--array-heap-limit 32` を付けてみましょう。`borrow rows[i]` で元の配列を読めるので、重さ 4 件を保存する `4 × 8 = 32` バイトで検索できます。`while` の中の `if` 文を次の 2 行に書き換えてみましょう。

```cerune title="find"
row: = rows[i];
if invoke(test, borrow row) { return i; }
```

`row: = rows[i];` で重さの配列もコピーし、`borrow row` でそのコピーを借ります。1 件目のコピーはその回の繰り返しが終わると解放されます。2 件目を取り出すときは元の 32 バイトに `3 × 8 = 24` バイトが加わります。上限が 55 なら `rows[i]` で停止し、56 なら同じ `1` を表示します。

### 判定関数と検索の向き

`std:collections::search` では、`position_by` は先頭から、`rposition_by` は末尾から調べます。最初に条件に合った行の添字を `Some` に入れて返します。どちらも、借りた範囲の先頭が添字 `0` です。

判定関数の型は `fn(borrow T, Q) -> bool` です。行 `T` を借り、検索条件 `Q` を値で受け取ります。条件を表す式は探索の前に 1 回評価します。空の範囲では判定関数を呼ぶ回数は 0 回で、結果は `None{}` です。次の例では、荷物に入っている品物の最小個数を検索条件にします。以下を `search_rows.ceru` に保存します。

```cerune title="search_rows.ceru"
import "std:collections::search" as search;

type Parcel {
    weights: [i64]
}

fn contains_at_least(borrow parcel: Parcel, count: i64) -> bool {
    return array_len(parcel.weights) >= count;
}

parcels: = [Parcel { weights: array_copy([500]) }, Parcel { weights: array_copy([300, 200, 400]) }];

print(search::position_by(borrow parcels, 3, fn contains_at_least));
print(search::position_by(borrow parcels, 1, fn contains_at_least));
print(search::rposition_by(borrow parcels, 1, fn contains_at_least));
print(search::position_by(borrow parcels, 4, fn contains_at_least));
```

```sh
cargo run --locked --bin cerune -- run search_rows.ceru
```

```text
Some{value: 1}
Some{value: 0}
Some{value: 1}
None{}
```

3 個以上入った荷物は添字 `1` の 1 件です。1 個以上なら両方が条件に合うので、先頭から探すと `0`、末尾から探すと `1` です。4 個以上の荷物はなく、結果は `None{}` です。この 4 回の検索も `--array-heap-limit 32` で実行できます。

条件に動的配列を含めた場合、判定関数を呼ぶたびにその配列をコピーします。たとえば `i64` を 1 個持つ動的配列を変数に保存し、検索条件として渡すと、呼び出し元、検索関数、判定関数の 3 か所で合計 24 バイトを使います。[実行試験](https://github.com/Cerune-Lang/Cerune/blob/5fcfcd158f0c0a5e4921acf11ed5ddc01137b5a2/tests/dynamic_arrays.rs)では、上限を 23 バイトにすると、判定関数に条件を渡す箇所で停止することも確認しています。

### 行と検索条件を借りる

回収対象の商品が一つでも入っている箱のうち、最初と最後の箱を探します。`std:collections::search` の `position_with` と `rposition_with` は、行 `T` と検索条件 `Q` がどちらもレコードのときに使えます。判定関数の型は `fn(borrow T, borrow Q) -> bool` です。[`recall.ceru`](https://github.com/Cerune-Lang/Cerune/blob/5fcfcd158f0c0a5e4921acf11ed5ddc01137b5a2/examples/recall.ceru) の `needs_inspection` は、箱 `Parcel` を一つずつ借りて、毎回同じ回収リスト `Recall` と商品番号を照合します。

```cerune title="recall.ceru"
import "std:collections" as items;
import "std:collections::search" as search;
import "std:option" as opt;

type Parcel {
    products: [i64]
}
type Recall {
    affected: [i64]
}

fn needs_inspection(borrow parcel: Parcel, borrow recall: Recall) -> bool {
    for (code: i64 in borrow parcel.products) {
        found: = items::position(borrow recall.affected, code);
        if found != opt::Option::<i64>::None {} {
            return true;
        }
    }
    return false;
}

parcels: = [Parcel { products: array_copy([101]) }, Parcel { products: array_copy([203, 110]) }, Parcel { products: array_copy([101, 305]) }];
recall: = Recall { affected: array_copy([110, 305]) };

print(search::position_with(borrow parcels, borrow recall, fn needs_inspection));
print(search::rposition_with(borrow parcels, borrow recall, fn needs_inspection));
```

```sh
cargo run --locked --bin cerune -- run recall.ceru
```

```text
Some{value: 1}
Some{value: 2}
```

先頭から探す `position_with` は商品番号 `110` を含む箱の添字 `1` を、末尾から探す `rposition_with` は `305` を含む箱の添字 `2` を返します。

実行コマンドの末尾に `--array-heap-limit 56` を付けてみましょう。箱の中の商品番号 5 件と回収リストの 2 件を `i64` で保存するので、`(5 + 2) × 8 = 56` バイトで両方の検索ができます。

値渡しで試すには、`position_with` と `rposition_with` を `position_by` と `rposition_by` に変えます。両方の呼び出しと `needs_inspection` の引数で、`recall` の前の `borrow` を外します。検索関数と判定関数がそれぞれ 16 バイトの回収リストをコピーします。上限を `56 + 16 × 2 = 88` バイトにすると、同じ添字 `1` と `2` が得られます。

元の例で回収リストを `[501, 502]` に変えると、該当する箱がなくなり、どちらの検索も `None{}` を返します。

## 配列の各要素を変換する

v0.14.0 開発版の `std:collections::transform` では、`map` と `map_rows` が入力の範囲を借り、先頭から順に関数 `apply` を呼びます。各要素に 1 回ずつ関数を適用し、同じ順序で結果を並べた配列 `[U]` を返します。

| 関数 | `apply` の型 | 1 回の呼び出しで渡すもの |
| --- | --- | --- |
| `map<T, U>` | `fn(T) -> U` | 要素の値。レコードに動的配列があれば、その内容もコピーします。 |
| `map_rows<T: Record, U>` | `fn(borrow T) -> U` | [名前付き積型](/reference/product-types/#名前付き積型の借用) の値を 1 件。関数の実行中にその行の配列を読めます。 |

どちらも最初の呼び出しの前に結果を置く領域を入力の件数分だけ予約します。空の範囲では呼び出しは 0 回で、結果も空です。借りた行をそのまま返す関数を渡すと、結果にはその行のコピーが入ります。[箱ごとの重さを記録する例](/paradigms/compare/#行ごとの変換と合計)では、各行から数値だけを取り出す場合の使用量を比較できます。

## 行と列の集計

v0.14.0 開発版の [`std:collections::transform`](https://github.com/Cerune-Lang/Cerune/blob/5fcfcd158f0c0a5e4921acf11ed5ddc01137b5a2/src/standard/collections_transform.ceru) では、初期値 `initial` から始め、先頭から順に `step` を呼んで集計します。`step` の第 1 引数は型 `A` の集計値です。次の呼び出しには、直前の `step` がそのまま返した集計値か、`Ok` に入れて返した集計値を渡します。

| 関数 | `step` の型 | 戻り値 |
| --- | --- | --- |
| `fold<T, A>` | `fn(A, T) -> A` | 集計値 `A` |
| `fold_rows<T: Record, A>` | `fn(A, borrow T) -> A` | 集計値 `A` |
| `try_zip_fold<L, R, A>` | `fn(A, L, R) -> A` | `Result<A, LengthMismatch>` |
| `try_fold<T, A, E>` | `fn(A, T) -> Result<A, E>` | `Result<A, E>` |
| `try_fold_rows<T: Record, A, E>` | `fn(A, borrow T) -> Result<A, E>` | `Result<A, E>` |

`fold` と `fold_rows` はどちらも入力の配列を借ります。`fold` では `step` が要素を値で受け取り、`fold_rows` ではレコードを 1 行ずつ借ります。空の範囲を渡すと、どちらも初期値を返します。[箱の重さを集計する例](/paradigms/compare/#行と列から重さを求める)で、行に動的配列があるときのコピーに必要な容量を比較できます。

`try_zip_fold` は 2 列を借り、同じ添字の要素を値で渡します。左右の列には[異なる型](/types/functions/#型パラメーターと型引数)を使えます。`std:result` を `res`、`std:collections::transform` を `transform` として読み込むと、箱の重さを集計した [`Result`](/reference/results/) の型は `res::Result<i64, transform::LengthMismatch>` です。

- 長さがそろうと、`Ok` の `value` に集計値が入ります。両方とも空なら初期値です。
- 長さが違うと、`Err` の `error` に `LengthMismatch` が入ります。`left_len` と `right_len` は左右の範囲の長さを表す `i64` です。範囲や初期値を求める式を含め、引数の式は `try_zip_fold` の呼び出し前に評価されます。`step` の呼び出しは 0 回です。

### 最初のエラーで集計を終える

`try_fold` と `try_fold_rows` はどちらも入力の配列を借ります。`step` は `try_fold` では要素を値で受け取り、`try_fold_rows` ではレコードを 1 行ずつ借ります。全件が成功すると最後の集計値が、空の範囲なら初期値が `Ok` に入ります。最初の `Err` で集計を終え、[型 `E` のエラー](/types/functions/#戻り値からエラーの型を推論する)をそのまま呼び出し元へ返します。

[軸の長さから要素数を求める例](https://github.com/Cerune-Lang/Cerune/blob/5fcfcd158f0c0a5e4921acf11ed5ddc01137b5a2/examples/shape_product.ceru)では、`try_fold` に `fn inspect` を渡して各軸の長さを調べます。`M` を `i64` の最大値とすると、`[M, 2, 0]` には長さ 0 の軸があるので、`M × 2` を計算する前に要素数 0 が確定します。`[M, 2, 0, -3, -4]` では、先頭を 0 番として 3 番の軸で `NegativeDimension` が返り、`-4` を調べる前に集計が終わります。

この例では [`?`](/reference/results/#失敗を呼び出し元に返す宣言) で `element_count` の呼び出し元まで `Err` を返します。呼び出し元はエラーを表示して次の入力に進めます。`step` の中で整数を 0 で割ると、通常は[その式で実行が停止します](/reference/results/#attempt-による実行時の失敗の取得)。

## ハッシュ索引とキーの照合

:::caution[v0.14.0 開発版の例]
[開発版の実行手順](/examples/preview/#ソースから開発版を実行する)に沿って準備し、`warehouse_counts.ceru` を `Cargo.toml` と同じ場所に保存します。
:::

棚卸で倉庫 7 番に 30 個、3 番に 12 個あると記録しました。7 番を数え直すと 29 個でした。倉庫番号を何度も指定して、最後に数えた個数を調べてみましょう。

[辞書 `Map`](/reference/development/#辞書と集合) は、登録順に先頭からキーを比較します。小さな表や検索回数が少ないときに手軽です。`std:collections::hash` の `HashMap` は、キーから検索を始める位置を計算するための**ハッシュ索引**を持ちます。一度作った表を `borrow stock` で渡すと、検索のたびに同じ索引を使えます。

```cerune title="warehouse_counts.ceru"
import "std:collections" as col;
import "std:collections::hash" as hash;
import "std:result" as res;

type Count { warehouse: u64, units: i64 }
type Stock = res::Result<hash::HashMap<u64, Count>, col::InsertError>;

fn warehouse(row: Count) -> u64 => row.warehouse;
fn hash_id(id: u64) -> u64 => id;
fn same(a: u64, b: u64) -> bool => a == b;

fn main() -> void {
    rows: = [
        Count { warehouse: 7, units: 30 },
        Count { warehouse: 3, units: 12 },
        Count { warehouse: 7, units: 29 },
    ];
    ops: = hash::keys(fn hash_id, fn same);
    match hash::try_index_by(borrow rows, fn warehouse, ops, 2) {
        Stock::Err { error: reason } => { print(reason); },
        Stock::Ok { value: stock } => {
            print(stock.keys.items);
            print(hash::position(borrow stock.keys, 3u64));
            print(hash::get(borrow stock, 7u64));
            print(hash::get(borrow stock, 3u64));
            print(hash::get(borrow stock, 11u64));
        },
    }
}
```

```sh
cargo run --locked --bin cerune -- run warehouse_counts.ceru
```

```text
[7, 3]
Some{value: 1}
Some{value: {warehouse: 7, units: 29}}
Some{value: {warehouse: 3, units: 12}}
None{}
```

`try_index_by` の最後の引数は、登録できる倉庫番号の数です。2 種類まで入るので、3 行目では 7 番の位置を保って値を更新できます。登録順は `[7, 3]`、7 番の在庫は 29 個です。上限を 1 に変えると、2 行目で 3 番を登録するときに `Full{}` が表示されます。

### 索引の衝突と登録順

この開発版では、行数と上限の小さい方の 2 倍の枠を索引に用意します。この例は 3 行、上限 2 なので 4 枠です。`hash_id` は倉庫番号をそのまま返し、その値を 4 で割った余りが最初に見る枠の番号です。

| 倉庫番号 | 調べる枠 | 結果 |
| --- | --- | --- |
| 7 | 3 | 最初の枠で 7 番が見つかる |
| 3 | 3 → 0 | 枠 3 には 7 番がある。先頭の枠 0 に戻ると 3 番が見つかる |
| 11 | 3 → 0 → 1 | 7 番、3 番と比べた後に空き枠に着くので `None` が返る |

このように複数のキーで最初の枠が重なることを**衝突**と呼びます。`hash::position` が返すのは登録順の添字です。3 番は 2 件目に登録したので、枠 0 から見つけても添字は 1 です。

`stock.keys.slots` を表示すると `[1, -1, -1, 0]` です。各枠の `i64` は登録順の添字を表し、空き枠には `-1` が入ります。倉庫番号と棚卸の行を保存する領域に加え、この 4 枠の要素に `4 × 8 = 32` バイト使います。

キーが各枠に散らばると、少ない比較で検索できます。すべてのキーが同じ枠から始まると、1 回の検索で全件を比べることがあります。この場合、異なるキーを `n` 件登録すると、先に入ったキーとの比較は合計 `n × (n - 1) / 2` 回です。

### ハッシュ関数と等価判定

`hash::keys(fn hash_id, fn same)` は、キーから `u64` のハッシュ値を計算する関数と、2 個のキーが等しいかを返す関数を組にします。登録時と検索時に同じ入力で同じ結果を返すようにします。

- `same(a, b)` が `true` なら、`hash_id(a)` と `hash_id(b)` も同じ値にします。異なるキーのハッシュ値が同じ場合は、`same` で見分けます。`hash_id` の戻り値を `0u64` に変えても、登録順と検索結果は同じです。検索の開始位置が枠 0 になるため、`stock.keys.slots` は `[0, 1, -1, -1]` に変わります。
- 各キーは自分自身と等しく、比較の左右を入れ替えても結果が同じになるようにします。`a` と `b`、`b` と `c` が等しければ、`a` と `c` も等しいと判定します。登録時に `same(a, a)` が `false` なら `InvalidKey` が返ります。
- 文字列には `hash::string_keys()` を使えます。この開発版では UTF-8 の全バイトから 32 ビットの FNV-1a でハッシュ値を求め、文字列の `==` で照合します。

番号の有無だけを調べるときは、`ids: [u64; 3] = [7, 3, 7];` のように番号を用意します。`hash::try_collect(borrow ids, ops, 2)` で集合 `HashSet` を作り、`Ok` から取り出した集合 `seen` を `hash::contains(borrow seen, 3u64)` に渡します。[辞書と集合のハッシュ索引の解説](https://github.com/Cerune-Lang/Cerune/blob/5fcfcd158f0c0a5e4921acf11ed5ddc01137b5a2/docs/design/collection-hash.ja.md)

## ビット集合と訪問済みの番号

ビット集合は、番号ごとに 1 ビットを使って集合に含まれるかどうかを記録します。グラフをたどるときは、訪問済みを 1、未訪問を 0 で表せます。v0.14.0 開発版の [`std:collections::bitset`](https://github.com/Cerune-Lang/Cerune/blob/2ac32e230413a56428dd99cc746f66d6ac2510d3/docs/reference/language.ja.md#ビット集合の操作) は、`u64` の配列を借ります。配列の 1 要素を 1 語と呼び、1 語で 64 個の番号の訪問状況を記録できます。

番号の総数 `size` と調べる番号 `bit` は `i64` です。`word_count(size)` は `size` を 64 で割って端数を切り上げた語数を [`Some`](/reference/results/) に入れて返します。0 個なら 0 語、負の値なら `None` です。

0 番から 64 番までの 65 個には 2 語を使います。0 番は `words[0]` の最下位、63 番は同じ語の最上位、64 番は `words[1]` の最下位です。

`plan_insert` は指定したビットを 1 に、`plan_remove` は 0 にした結果を計算します。`Edit::Ready` が返ったら `value` を `words[index]` に書き込みます。指定したビットが変わるときは `changed` が `true` です。最後の語の余ったビットも含め、ほかのビットは元の値を保ちます。

[開発版の実行手順](/examples/preview/#ソースから開発版を実行する)に沿って、次の例を `Cargo.toml` と同じ場所に保存します。

```cerune title="visited.ceru"
import "std:collections::bitset" as bits;

fn main() -> void {
    size: i64 = 65;
    mut words: [u64; 2] = [0, 0];
    print(bits::word_count(size));
    for (id: i64 in [63, 64, 63]) {
        bits::Edit::Ready { index: at, value: word, changed: added } =
            bits::plan_insert(borrow words, size, id) else { return; };
        words[at] = word;
        print((id, at, added));
    }
    print(bits::contains(borrow words, size, 64));
    print(bits::contains(borrow words, size, 65));
}
```

```sh
cargo run --locked --bin cerune -- run visited.ceru
```

```text
Some{value: 2}
(63, 0, true)
(64, 1, true)
(63, 0, false)
Some{value: true}
None{}
```

丸括弧の各行は `(番号, 語の添字, 今回追加したか)` です。63 番をもう一度登録すると、すでにビットが 1 なので `false` になります。

`contains` は登録の有無を `Some` に入れて返します。番号は 0 以上 `size` 未満です。番号が範囲外か、配列の長さが必要な語数と異なると、`contains` は `None`、追加と削除は `Invalid` を返します。

`size` の初期値を 65 から 66 に変えてみましょう。65 番も範囲に入り、そのビットは初期値の 0 なので、最後の出力が `Some{value: false}` に変わります。

### 同じブロックを通る経路をたどる

[`reachable_blocks.ceru`](https://github.com/Cerune-Lang/Cerune/blob/2ac32e230413a56428dd99cc746f66d6ac2510d3/examples/reachable_blocks.ceru) は、`for_sum.ceru` の [MIR の分岐](/how/flow/#mir-の分岐と合流)をたどります。命令のまとまりを表す基本ブロックには、0 から 8 までの番号が付いています。

最初の行き先を[両端キュー](/reference/development/#両端キュー)の先頭に、分岐のもう一方を末尾に加えます。先頭から番号を取り出すたびに `plan_insert` を呼び、`changed` が `true` のときだけその先を調べます。こうすると、ループで再び通る `bb1` や 2 通りの経路が合流する `bb4` も、行き先を調べるのは 1 回です。

```sh
cargo run --locked --bin cerune -- run examples/reachable_blocks.ceru
```

`bb5` の `continue` から直接 `bb4` に進むため、入口の `bb0` からたどれるのは `bb0`～`bb7` です。最後の行の `("unreachable", 8)` が、未訪問の `bb8` を示します。

## Arena と型付き ID

v0.14.0 開発版の `std:collections::arena` では、配列の要素を `Id<T>` で指定します。`T` は要素の型、`index` は `i64` の添字です。`Block` の配列には `Id<Block>` を使います。この配列と `Id<i64>` を `arena::get` に渡すと、型検査で番号を渡した位置にエラーが出ます。

[`block_arena.ceru`](https://github.com/Cerune-Lang/Cerune/blob/bd1904fef90ffecbeaacff77e5691db59c361159/examples/block_arena.ceru) では、繰り返しの本体から入口へ戻れるように、まず入口の 0 番に仮の値 `Pending` を置きます。本体と出口を追加してから、0 番を `Test` に書き換えます。

| 添字 | ブロック | 実行すること |
| --- | --- | --- |
| 0 (`head`) | `Test` | `count` が 3 未満なら 1 番へ、3 に達したら 2 番へ進む |
| 1 (`body`) | `Count` | `count` を表示して 1 増やし、0 番に戻る |
| 2 (`exit`) | `Stop` | 繰り返しを終える |

`arena::next_id(borrow blocks)` が返す ID の添字は、配列の現在の長さです。2 件を入れた後で[容量を 3 枠に広げる](/reference/arrays/#追加と容量)と、長さは 2 のままです。出口に使う `exit.index` は 2 で、この時点では `arena::contains(borrow blocks, exit)` は `false` です。`array_try_push` で `Stop` の追加に成功すると `true` に変わり、入口と本体は引き続き 0 番と 1 番で読めます。

[開発版のソース](/examples/preview/#ソースから開発版を実行する)で実行すると、0 → 1 → 0 → 1 → 0 → 1 → 0 → 2 の順に進みます。表示するのは 1 番を通るときの `count` なので、出力は順に `0`、`1`、`2` です。

```sh
cargo run --locked --bin cerune -- run examples/block_arena.ceru
```

`arena::id_at(borrow blocks, 2)` は出口の ID を、`arena::get(borrow blocks, exit)` は `Stop` のコピーを `Some` に入れて返します。どちらも添字が範囲外なら `None` を返します。

[スライス](/reference/arrays/#スライスと読み取り専用の借用)の先頭は 0 番なので、`blocks[1 .. 3]` の 0 番は `Count` です。同じ型の配列が複数あるときは、ID を取得した配列と範囲を呼び出し側で覚えておきます。

### ファイル番号と探索の深さ

たとえば `station` から `tide` と `tower` を読み込むと、両方とも深さ 1 にあります。ファイル番号は `tide` が 1、`tower` が 2 です。探索中のファイルを覚える配列 `stack` の **どこに書き込むか** は深さで決まり、**何を書き込むか** はファイル番号で決まります。

```cerune title="file_ids.ceru"
import "std:collections::arena" as arena;
import "std:option" as opt;

type File {
    name: string
}

fn main() -> void {
    files: = [File { name: "station" }, File { name: "tide" }, File { name: "tower" }];
    entry: = arena::Id::<File> { index: 0 };
    mut stack: = [entry, entry];
    depth: = 1;
    opt::Option::<arena::Id<File>>::Some { value: tower } = arena::id_at(borrow files, 2) else {
        return;
    };
    stack[depth] = tower;
    print(files[stack[depth].index].name);
}
```

```sh
cargo run --locked --bin cerune -- run file_ids.ceru
```

```text
tower
```

`stack[depth] = tower;` の右辺を `depth` に変えてみてください。`stack` の要素は `Id<File>` なので、右辺の整数を指して型の違いが報告されます。代入を元に戻して `arena::id_at` の第 2 引数を 1 に変えると、同じ深さでファイルが `tide` に替わります。この例は[コンパイラが読み込むファイルをたどる実験](https://github.com/Cerune-Lang/Cerune/blob/bd1904fef90ffecbeaacff77e5691db59c361159/experiments/timing/arena.ja.md#ファイル番号と探索の深さ)をもとにしています。
