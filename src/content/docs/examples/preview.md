---
title: v0.14.0 開発版の機能と作例
description: 配列の変換と集計、型の別名、関数値、ブロックの整形、ドット記法、整数の表示、辞書と集合、二分探索を開発版で試します。
---

:::caution[開発版が必要です]
このページのプログラムは **v0.14.0 に向けて開発中**の機能を使います。公開版 v0.13.0 では[在庫検索を 3 通りに書く例](/examples/recipes/)を試せます。
:::

## 機能別の作例

配列を処理するときは、必要な結果に合わせて操作を選びます。例えば、全体の合計を求めるには `fold`、条件に合う要素を後で使うには `filter` が使えます。

| 書き方や機能 | 開発版の例 |
| --- | --- |
| 命令型・手続き型 | [ループで箱の重さに品物を足す](#ループと-mapfold-による配列の集計) |
| 関数型・式指向 | [判定関数を渡して `filter`、`any`、`all` を使う](/reference/development/#判定関数による配列の絞り込みと短絡評価) |
| 行の借用と 2 列の集計 | [各行を借りて箱の重さを求め、2 列の長さが違う場合の戻り値を確かめる](/paradigms/compare/#行と列から重さを求める) |
| ジェネリック | [配列と関数の型に `Batch<T>`、`Predicate<T>` という別名を付ける](/reference/development/#型別名と型引数) |
| Unicode スカラーの反復 | [月の位置を探し、`fold` で文字を数える](/reference/development/#utf-8-のバイト位置と-unicode-スカラー値) |
| 型と長さを指定した関数値 | [ファイル番号と名前から関数と定数を探す](#ファイルと名前による宣言の検索) |
| 引数を借りる関数値 | [配送伝票の個数と総重量を求める](#配送伝票の個数と総重量) |
| 比較関数と二分探索 | [名前を指定して行番号を探す](#比較関数を使った二分探索) |
| 辞書と集合 | [倉庫番号ごとに入出庫を集計する](#辞書と集合の登録順) |
| 両端キュー | [急ぎのタスクを先頭に加え、末尾のタスクを取り消す](/reference/development/#両端キュー) |
| ビット集合 | [ループをたどって各ブロックの初回訪問を記録する](/reference/collections/#ビット集合と訪問済みの番号) |
| 型付き ID | [繰り返しの入口、本体、出口をつなぐ](/reference/collections/#arena-と型付き-id) |
| ドット記法による関数呼び出し | [点を `start.move_right(5)` で動かす](#ドット記法と関数の第-1-引数) |

[条件の括弧](/reference/development/#条件式を囲む丸括弧)や[ブロックの書き方](#ブロックの表記と整形)は、どの方法を使うときも選べます。

## ソースから開発版を実行する

Git と Rust（Cargo を含む）を用意します。Windows では MSVC と Windows SDK も使います。初めてソースを取得する場合は、作業用のフォルダーで次のコマンドを実行します。

```sh
git clone https://github.com/Cerune-Lang/Cerune.git
cd Cerune
git switch --detach bd1904fef90ffecbeaacff77e5691db59c361159
```

`Cargo.toml` があるフォルダーで次のコマンドを実行します。このページと[開発版リファレンス](/reference/development/)の作例には、ヘルプに `cerune repl syntax show` があり、`cerune fmt` で `--blocks`、`--conditions`、`--function-bodies` を選べる版を使います。

```sh
cargo run --locked --bin cerune -- --help
```

`cargo run --locked --bin cerune --` は、インストール済みの公開版をそのままにして、手元のソースから Cerune をビルドして実行します。最後の `--` に続く部分が Cerune への指示です。以下では、試したいプログラムをコード欄のファイル名で `Cargo.toml` と同じ場所に保存します。

作例の確認に使ったのは [Cerune の bd1904fe](https://github.com/Cerune-Lang/Cerune/tree/bd1904fef90ffecbeaacff77e5691db59c361159) です。この開発版も `--version` には `0.13.0` と表示します。ハッシュ表の例は `examples/symbol_index.ceru`、型と長さを指定した関数値を使う例は `examples/symbol_keys_by_type.ceru` です。行を借りる検索は `examples/search_rows.ceru`、[行と検索条件を借りる検索](/reference/collections/#行と検索条件を借りる)は `examples/recall.ceru` で試せます。

## ループと map、fold による配列の集計

ループでは、配列の各要素を処理しながら合計を更新できます。`map` は各要素に関数を適用し、結果を入力順に並べた新しい配列を作ります。`fold` は初期値から始めて、これまでの結果と次の要素を関数に渡し、一つの値にまとめます。

箱は 100 g、包み紙は品物 1 つにつき 50 g です。200 g と 500 g の品物を入れ、配列の `0` で空き場所を表します。中身のある場所だけに包み紙を加えます。

```cerune title="parcels.ceru"
import "std:collections::transform" as transform;

fn add(total: i64, grams: i64) -> i64:
    return total + grams;

contents: = [200, 0, 500];
paper: i64 = 50;
crate: i64 = 100;

mut total: i64 = crate;
for (grams: in borrow contents):
    if grams > 0:
        total = total + grams + paper;
print(total);

wrap: = fn [paper: i64](grams: i64) -> i64 {
    return if grams > 0 { grams + paper } else { 0 };
};
weights: = transform::map(borrow contents, wrap);
print(weights);
print(transform::fold(borrow weights, crate, fn add));

empty: = array_empty::<i64>();
print(transform::fold(borrow empty, crate, fn add));
```

```sh
cargo run --locked --bin cerune -- run parcels.ceru
```

```text
900
[250, 0, 550]
900
100
```

1. ループでは箱の重さを `total` に入れ、品物と包み紙の重さを順に足します。最初の出力は `900` です。
2. `map` に `wrap` を渡すと、包装後の重さが `[250, 0, 550]` になります。`fold` で箱の重さを初期値にし、`add` で各要素を足すと、こちらも合計は `900` です。
3. `array_empty::<i64>()` は要素数 0 の動的配列を作ります。品物がないときの `fold` は初期値の 100 をそのまま返します。

### ループによる件数の集計と filter による抽出

個数だけなら、ループで条件に合うたびに 1 を足します。重さも後で使うなら、`filter` で条件に合う要素を入力順に集められます。ここでは集めた配列の長さを読みます。

5 個の荷物 `[500, 550, 700, 480, 550]` のうち、500 g を超えるのは `[550, 700, 550]` の 3 個です。どちらの方法でも荷物 1 個につき判定関数 `heavy` を 1 回呼びます。計測用のプログラムでは、重さを `Mass`、重さの配列を `Batch<Mass>`、判定関数の型を `Predicate<Mass>` という別名で表します。

1 回の計測で同じ 5 個を 32 回調べ、合計が 96 個になることを確かめます。各方法を 3 回ずつ試してから、実行順を交互に替えて 10 組を測りました。表は Windows x64 の 1 台で [bf3a67b9](https://github.com/Cerune-Lang/Cerune/tree/bf3a67b9ba512b286e162901502fce034874b92d) のデバッグビルドを使ったときの中央値です。

| 実行方法 | ループで数える | `filter` で集めて数える |
| --- | ---: | ---: |
| VM | 8,395,900 ns | 13,904,950 ns |
| Cerune Native（Clang でリンク） | 17,000 ns | 37,100 ns |

<details><summary>計測用のプログラムと実行手順</summary>

```cerune title="measure-parcel.ceru"
import "std:collections::transform" as transform;
import "std:time" as time;

type Mass = i64;
type Batch<T> = [T];
type Predicate<T> = fn(T) -> bool;

fn heavy(grams: Mass) -> bool {
    return grams > 500;
}

fn count(borrow weights: Batch<Mass>, test: Predicate<Mass>, collect: bool) -> i64 {
    if collect {
        matches: = transform::filter(borrow weights, test);
        return array_len(matches);
    }
    mut n: = 0;
    for (weight: Mass in borrow weights) {
        if invoke(test, weight) {
            n = n + 1;
        }
    }
    return n;
}

fn measure(borrow weights: Batch<Mass>, collect: bool) -> i64 {
    mut total: = 0;
    for (mut i: i64 = 0; i < 32; i = i + 1) {
        total = total + count(borrow weights, fn heavy, collect);
    }
    return total;
}

fn main() -> void {
    weights: = [500, 550, 700, 480, 550];
    for (mut i: i64 = 0; i < 3; i = i + 1) {
        if measure(borrow weights, false) != 96 || measure(borrow weights, true) != 96 {
            print("warmup mismatch");
            return;
        }
    }
    for (mut i: i64 = 0; i < 10; i = i + 1) {
        first_collects: = i % 2 == 1;
        second_collects: = !first_collects;
        start: = time::monotonic_ns();
        first: = measure(borrow weights, first_collects);
        middle: = time::monotonic_ns();
        second: = measure(borrow weights, second_collects);
        finish: = time::monotonic_ns();
        if first != 96 || second != 96 {
            print("result mismatch");
            return;
        }
        if first_collects {
            print([finish - middle, middle - start]);
        } else {
            print([middle - start, finish - middle]);
        }
    }
}
```

VM で実行すると、各行に `[ループの時間, filter の時間]` がナノ秒で表示されます。

```sh
cargo run --locked --bin cerune -- run-vm measure-parcel.ceru
```

Windows x64 の PowerShell で [Cerune Native](/how/linking/) も試せます。Clang を `PATH` に追加し、MSVC のビルドツールと Windows SDK を用意します。出力先には新しいフォルダー名を指定します。

```powershell
cargo run --locked --bin cerune -- build native measure-parcel.ceru --target x86_64-pc-windows-msvc --linker (Get-Command clang.exe).Source -o measure-parcel-build
.\measure-parcel-build\program.exe
```

</details>

[配列の上限を変えて比べる](/paradigms/compare/)と、重さを保存している途中で止まる場合と、すべての重さを集めてからコピーで止まる場合を確認できます。

## ブロックの表記と整形

名前付き関数や `if`・`else if`・`else`・`while`・`for` の文では、行末に `:` を置き、次の行から空白で字下げできます。代入や呼び出しの末尾の `;` は残します。`if` 文では `else` を対応する `if` と同じ位置にそろえます。パターンを使う束縛では、[数字の行を合計する例](/reference/development/#字下げによるブロックと-binding-else)のように調べる値の後ろに `else:` を書けます。

クロージャと `if` 式、`match`、空のブロック `{}` には波括弧を使います。`parcels.ceru` の `wrap` はクロージャで、戻り値を `if` 式で選びます。次のコマンドで `wrap` とループの本体を見比べてみましょう。

```sh
cargo run --locked --bin cerune -- fmt parcels.ceru --blocks braces
cargo run --locked --bin cerune -- fmt parcels.ceru --blocks indent
cargo run --locked --bin cerune -- fmt parcels.ceru --blocks preserve
```

順に、波括弧に変える、字下げに変える、元の書き方を保つ、という整形結果を表示します。[プロジェクト](/guide/projects/)で字下げにそろえる場合は `Cerune.toml` に次の設定を入れます。

```toml
[syntax]
blocks = "indent"
```

`"braces"` は波括弧を指定します。既定の `"either"` では両方の書き方を同じファイルで使えます。

## ドット記法と関数の第 1 引数

ドット記法では、ドットの前の式を一度評価し、その値を関数の第 1 引数に渡します。続く引数は左から順に評価します。

点を右へ 5 だけ動かすには、`move_right(start, 5)` と `start.move_right(5)` のどちらでも同じ関数を呼べます。

```cerune title="move.ceru"
type Point {
    x: i64,
    y: i64,
}

fn move_right(point: Point, distance: i64) -> Point:
    return Point { ..point, x: point.x + distance };

start: = Point { x: 10, y: 4 };
next: = start.move_right(5);
print(next == move_right(start, 5));
print((start.x, next.x, next.y));
```

```sh
cargo run --locked --bin cerune -- run move.ceru
```

```text
true
(10, 15, 4)
```

最初の行の `true` は 2 通りの結果が等しいことを示します。[更新式](/reference/product-types/)の `..point` で元の座標をコピーし、`x` だけを 15 にした新しい点を返します。開始点の `x` は 10、移動先の `y` は 4 のままです。

`start.move_right(5).move_right(2)` と続けて書くと、最初の戻り値が次の呼び出しの第 1 引数になります。`move_right(move_right(start, 5), 2)` と同じく、最終的な `x` は 17 です。

## 整数のゼロ埋めと最小桁数

`std:num::format` のうち、名前が `_padded` で終わる関数は、第 2 引数で指定した最小桁数まで左側をゼロで埋めます。0 から 20 までを指定でき、元の桁数がそれ以上なら全桁を残します。負の数の符号は桁数に含めず、ゼロの前に置きます。

ログに書くパケット番号は 4 桁、16 進数のフラグは 2 桁、バイト数の増減は 3 桁にそろえます。

```cerune title="digits.ceru"
import "std:num::format" as fmt;

print(fmt::decimal_u64_padded(7u64, 4));
print(fmt::hex_u64_padded(10u64, 2));
print(fmt::decimal_i64_padded(-3i64, 3));
print(fmt::decimal_i64_padded(42i64, 21));
```

```sh
cargo run --locked --bin cerune -- run digits.ceru
```

```text
Some{value: "0007"}
Some{value: "0a"}
Some{value: "-003"}
None{}
```

初めの 3 回は、整形した文字列が `Some` に入ります。最後の呼び出しは最小桁数に 21 を指定したため、[`None`](/reference/results/) を返します。

## ソースに付属する作例一覧

`examples/` には入力を変えたプログラムもあります。次の表の順で実行できます。

| ファイル | 使用する機能 | 確認できる結果 |
| --- | --- | --- |
| `parcel_totals.ceru` | ループと `map`、`fold` | 箱をまとめた組ごとの重さは `[500, 550, 500]`。外箱 100 g を足すとどちらも 1650 g |
| `parcel_weights.ceru` | [レコードの借用と `map_rows`](/paradigms/compare/#行ごとの変換と合計) | 箱ごとの重さを記録して外箱と一緒に合計し、総重量だけを求める場合と配列の使用量を比べる |
| `point_path.ceru` | ドット記法での連続した呼び出し | 点が `(10, 20)` から `(15, 22)` に移動する |
| `packet_log.ceru` | 整数のゼロ埋め | `packet=0007 flags=0x0a delta=-003` |
| `parcel_types.ceru` | 型の別名と `filter` | 500 g を超える荷物はループでも `filter` でも 3 個で、重さは `[550, 700, 550]` |

```sh
cargo run --locked --bin cerune -- run examples/parcel_totals.ceru
cargo run --locked --bin cerune -- run examples/parcel_weights.ceru --array-heap-limit 112
cargo run --locked --bin cerune -- run examples/point_path.ceru
cargo run --locked --bin cerune -- run examples/packet_log.ceru
cargo run --locked --bin cerune -- run examples/parcel_types.ceru
```

### 配送伝票の個数と総重量

[配送伝票の例](https://github.com/Cerune-Lang/Cerune/blob/5fcfcd158f0c0a5e4921acf11ed5ddc01137b5a2/examples/borrowed_operations.ceru)では、1 便目には箱ごとに重さを記録し、2 便目には同じ重さの箱をまとめて記録しています。どちらも箱の個数と総重量を伝票に記入します。

```sh
cargo run --locked --bin cerune -- run examples/borrowed_operations.ceru --array-heap-limit 56
```

```text
(3, 900)
(5, 1200)
```

| 記録の型 | `count` に渡す関数 | `grams` に渡す関数 |
| --- | --- | --- |
| `Batch<i64>` | `fn count::<i64>` が配列の要素を数えて 3 箱 | `fn sum_weights` が 300 + 200 + 400 = 900 g と集計 |
| `GroupedBatch` | `fn count_boxes` が 2 行の箱数を足して 2 + 3 = 5 箱 | `fn weigh_lots` が 2 × 300 + 3 × 200 = 1200 g と集計 |

`manifest` は[二つの関数をまとめた値](/paradigms/objects/#型に合わせた操作の組)を `ops` として受け取ります。`invoke(ops.count, borrow batch)` と `invoke(ops.grams, borrow batch)` はどちらも元の配列を読みます。動的配列に使える容量は 1 便目の 3 個の重さに 24 バイト、2 便目の 2 組の箱数と重さに 32 バイト、計 56 バイトで足ります。

2 便目の `boxes: 3` を `boxes: 4` に替えてみましょう。行数は 2 のまま、箱が 1 個増えて 200 g 重くなるので、2 行目は `(6, 1400)` になります。

### 辞書と集合の登録順

辞書はキーと値を対応付け、集合は同じ要素を一度だけ記録します。[開発版の辞書と集合](/reference/development/#辞書と集合)では、同じキーの値を更新しても、同じ要素を再び追加しても、最初に登録した順番が保たれます。

[在庫の例](https://github.com/Cerune-Lang/Cerune/blob/5fcfcd158f0c0a5e4921acf11ed5ddc01137b5a2/examples/inventory_map.ceru)では、入出庫を 1 件ずつ読み、倉庫番号を集合 `seen` に、件数と増減の合計を辞書 `stock` に記録します。[公開版の配列の例](/reference/collections/#二分探索と一致する範囲)では同じ記録を倉庫番号の昇順に並べて検索しています。

```sh
cargo run --locked --bin cerune -- run examples/inventory_map.ceru
```

```text
[10, 4, 12]
(10, true, Some{value: (3, 9)})
(11, false, None{})
(12, true, Some{value: (2, 0)})
```

倉庫番号は `10, 4, 12, 10, 12, 10` の順に登場します。集合 `seen` には、それぞれが最初に登場した順に `[10, 4, 12]` が残ります。10 番の集計は `(1, 4)`、`(2, 1)`、`(3, 9)` と変わります。11 番は記録がないので `None`、12 番は 2 件の増減が打ち消し合うので `Some` の中に `(2, 0)` が入っています。

- `print(seen);` の直後に `print(set::remove(borrow seen, 4u64));` と `print(seen);` を追加します。4 番を取り除いた結果は `[10, 12]`、元の集合は `[10, 4, 12]` です。
- `collect(3)` を `collect(2)` に変えてみましょう。3 番目の倉庫 12 を登録しようとしたとき、`try_insert` が `Err` を返します。[`?`](/reference/results/) で呼び出し元に戻り、`main` が理由の `Full{}` を表示します。

[配列と辞書・集合の計測](https://github.com/Cerune-Lang/Cerune/blob/5fcfcd158f0c0a5e4921acf11ed5ddc01137b5a2/experiments/timing/README.md#在庫の記録を追加して倉庫番号で引く)では、同じ 6 件を倉庫番号の昇順で渡します。登録のたびに合計を更新する方法と、検索したときに足す方法で、登録時間、検索時間、配列に使う容量を比べられます。

### 比較関数を使った二分探索

`std:collections::ordered` の `equal_range_by` は、指定した比較関数と同じ順で並べた配列を二分探索します。結果は一致する範囲の先頭と、最後の要素の次の添字です。比較関数は要素が探す値より前なら負、一致なら 0、後なら正の数を返します。

`examples/symbol_lookup.ceru` には、名前と行番号を持つ `Symbol` が `add`、`add`、`append`、`size`、`size` の順に並んでいます。`ordered::equal_range_by(borrow symbols, "size", fn by_name)` で、名前が `size` の行をまとめて探します。

```sh
cargo run --locked --bin cerune -- run examples/symbol_lookup.ceru
```

```text
(3, 5)
3
10
(3, 3)
```

`by_name` は各要素の名前と検索する文字列を比べます。`(3, 5)` は添字 3 と 4 の 2 件です。`symbols[first .. end]` を順に読むと、ソースの 3 行目と 10 行目だとわかります。`remove` は 0 件なので、挿入位置 3 が両端に入った `(3, 3)` になります。

[キーの照合と抽出](/reference/development/#キーの照合と抽出)では、最初の 1 件を探す方法や、同名の宣言から最後の値を残す辞書と比べられます。

### ファイルと名前による宣言の検索

`l::tick` と `r::tick` はどの行で宣言されているでしょうか。Ribune の名前検索を簡略化した[宣言の検索例](https://github.com/Cerune-Lang/Cerune/blob/5fcfcd158f0c0a5e4921acf11ed5ddc01137b5a2/examples/symbol_keys_by_type.ceru)では、ファイル 0 がファイル 1 を `l`、ファイル 2 を `r` という別名で読み込みます。両方に `tick` があるので、名前だけで先頭から探すと `r::tick` でもファイル 1 の 6 行目が見つかります。

`lookup` はファイル番号と名前が両方一致した最初の行を返します。まず別名に対応する読み込み先 `target` を調べ、そのファイルで関数 `tick` と定数 `limit` を順に探します。

| 調べる行の型 | `lookup` に渡す関数 | キーに使う値 |
| --- | --- | --- |
| `Import` | `fn import_key` | 読み込む側のファイル番号 `owner` と別名 `alias` |
| `Header` | `fn key::<Header>` | 宣言のあるファイル番号 `source` と関数名 `name` |
| `Constant` | `fn key::<Constant>` | 宣言のあるファイル番号 `source` と定数名 `name` |

`Header` と `Constant` にはどちらも `source` と `name` があるので、`key<T>` を一度定義すれば済みます。`key::<Header>(row)` はその行のキーを返します。`fn key::<Header>` は[関数を値として渡す式](/reference/development/#型と長さを指定した関数値)です。`lookup` が `key_of` として受け取り、各行で `invoke(key_of, row)` を呼びます。

```sh
cargo run --locked --bin cerune -- run examples/symbol_keys_by_type.ceru
```

```text
Some{value: {source: 1, name: "tick", line: 6}}
None{}
Some{value: {source: 2, name: "tick", line: 9}}
Some{value: {source: 2, name: "limit", value: 30}}
```

最初の 2 行は `l` の結果です。`tick` は 6 行目にあり、`limit` は見つからないので `None` です。次の 2 行は `r` の結果です。`tick` は 9 行目にあり、`limit` の値は 30 です。

この `lookup` は配列を借りて各行を調べます。`invoke` の引数 `row` は[値渡し](/types/ownership/)です。行に動的配列を追加すると、関数に行を渡すときにその配列もコピーされます。[行を借りる検索](/reference/collections/#検索時の行の借用とコピー)では、`borrow rows[i]` と `row: = rows[i];` で配列に必要な容量がどう変わるかを試せます。
