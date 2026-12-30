---
title: v0.14.0 開発版の例
description: 荷物をループと関数で集計し、型に別名を付け、条件の括弧やブロックの書き方を選びます。
---

:::caution[開発版が必要です]
このページのプログラムは **v0.14.0 に向けて開発中**の機能を使います。公開版 v0.13.0 では[在庫検索を 3 通りに書く例](/examples/recipes/)を試せます。
:::

## 書き方から探す

同じ荷物でも、合計だけが必要な場合と、重い荷物を一覧に残したい場合があります。求める結果に合わせて書き方を組み合わせられます。

| 試したい書き方 | 開発版の例 |
| --- | --- |
| 命令型・手続き型 | [ループで箱の重さに品物を足す](#荷物の重さを2通りに集計する) |
| 関数型・式指向 | [判定関数を渡して `filter`、`any`、`all` を使う](/reference/development/#条件に合う荷物を選ぶ) |
| ジェネリック | [配列と関数の型に `Batch<T>`、`Predicate<T>` という別名を付ける](/reference/development/#型に名前を付ける) |
| 文字列を順に読む | [月の位置を探し、`fold` で文字を数える](/reference/development/#店名の中で月の印を探す) |
| 比較関数を使った検索 | [名前を指定して行番号を探す](#名前から行番号を探す) |
| 辞書と集合 | [倉庫番号ごとに入出庫を集計する](#倉庫の登録順を調べる) |
| 値から操作を続けて書く | [点を `start.move_right(5)` で動かす](#ドットの前に最初の引数を書く) |

[条件の括弧](/reference/development/#条件の括弧を選ぶ)や[ブロックの書き方](#波括弧とインデントを切り替える)は、どの方法を使うときも選べます。

## ソースから開発版を実行する

Git と Rust（Cargo を含む）を用意します。Windows では MSVC と Windows SDK も使います。初めてソースを取得する場合は、作業用のフォルダーで次のコマンドを実行します。

```sh
git clone https://github.com/Cerune-Lang/Cerune.git
cd Cerune
git switch --detach 3d2d7a01926715961c94643545800eca9b9d3bea
```

`Cargo.toml` があるフォルダーで次のコマンドを実行します。このページと[開発版リファレンス](/reference/development/)には、`cerune fmt` の説明に `--blocks` と `--conditions` の両方がある版を使います。

```sh
cargo run --locked --bin cerune -- --help
```

`cargo run --locked --bin cerune --` は、インストール済みの公開版をそのままにして、手元のソースから Cerune をビルドして実行します。最後の `--` に続く部分が Cerune への指示です。以下では、試したいプログラムをコード欄のファイル名で `Cargo.toml` と同じ場所に保存します。

作例の確認に使ったのは [Cerune の 3d2d7a01](https://github.com/Cerune-Lang/Cerune/tree/3d2d7a01926715961c94643545800eca9b9d3bea) です。この開発版も `--version` には `0.13.0` と表示します。辞書と集合を試すときは `examples/inventory_map.ceru` があることを確かめます。

## 荷物の重さを2通りに集計する

箱は 100 g、包み紙は品物1つにつき 50 g です。200 g と 500 g の品物を入れ、配列の `0` で空き場所を表します。中身のある場所だけに包み紙を加えます。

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

1. ループは箱の重さから始めて、品物を包むたびに `total` を更新します。
2. `map` は `wrap` を順に呼び、包装後の重さを新しい配列 `[250, 0, 550]` に入れます。`fold` は箱の重さを初期値とし、合計と次の重さを `add` に渡します。どちらも合計は 900 g です。
3. `array_empty::<i64>()` は要素数 0 の動的配列を作ります。品物がないときの `fold` は初期値の 100 をそのまま返します。

### 個数だけを数えるか、重さも残すか

5 個の荷物 `[500, 550, 700, 480, 550]` のうち、500 g を超えるのは 3 個です。個数だけなら、ループで条件に合うたびに 1 を足します。重さも後で使うなら、`filter` で `[550, 700, 550]` を入力順に残せます。ここではその配列の長さを読みます。どちらも荷物 1 個につき判定関数 `heavy` を 1 回呼びます。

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

## 波括弧とインデントを切り替える

`fn` で名前を付けた関数や `if`・`else if`・`else`・`while`・`for` の文では、行末に `:` を置き、次の行から空白で字下げできます。代入や呼出しの末尾の `;` は残します。`if` 文では `else` を対応する `if` と同じ位置にそろえます。パターンを使う束縛では、[数字の行を合計する例](/reference/development/#整数を読み取れた行だけを合計する)のように調べる値の後ろに `else:` を書けます。

`parcels.ceru` の `wrap` はクロージャで、戻り値を `if` 式で選びます。クロージャと `if` 式、`match`、空のブロック `{}` には波括弧を使います。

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

## ドットの前に最初の引数を書く

点を右へ 5 だけ動かします。関数名から書く `move_right(start, 5)` と、点から書く `start.move_right(5)` で、同じ関数を呼べます。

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

最初の行の `true` は2通りの結果が等しいことを示します。[更新式](/reference/product-types/)の `..point` で元の座標をコピーし、`x` だけを 15 にした新しい点を返します。開始点の `x` は 10、移動先の `y` は 4 のままです。

`start.move_right(5).move_right(2)` と続けて書くと、最初の戻り値が次の呼び出しの第1引数になります。`move_right(move_right(start, 5), 2)` と同じく、最終的な `x` は 17 です。

## 整数の桁をゼロでそろえる

ログに書くパケット番号は4桁、16進数のフラグは2桁、バイト数の増減は3桁にそろえます。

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

第2引数は最小桁数です。0〜20 を指定でき、負の数では数字の前に符号が付きます。入力の桁数が指定より多いときは全桁を残します。最後の例は 21 を指定したため [`None`](/reference/results/) を返します。

## ソースに付属する例を実行する

`examples/` には入力を変えたプログラムがあります。1つ目は複数の箱をまとめて量り、合計は 1650 g です。2つ目は点を `(10, 20)` から `(15, 22)` に動かします。3つ目は `packet=0007 flags=0x0a delta=-003` と表示します。4 つ目は 500 g を超える荷物をループと `filter` で数えます。どちらも 3 個で、重さの一覧は `[550, 700, 550]` です。

```sh
cargo run --locked --bin cerune -- run examples/parcel_totals.ceru
cargo run --locked --bin cerune -- run examples/point_path.ceru
cargo run --locked --bin cerune -- run examples/packet_log.ceru
cargo run --locked --bin cerune -- run examples/parcel_types.ceru
```

### 倉庫の登録順を調べる

[公開版の配列の例](/reference/collections/#倉庫ごとに入出庫を数える)では倉庫番号を昇順に並べて検索しました。[開発版の辞書と集合](/reference/development/#倉庫番号で在庫を調べる)を使う[在庫の例](https://github.com/Cerune-Lang/Cerune/blob/3d2d7a01926715961c94643545800eca9b9d3bea/examples/inventory_map.ceru)は、入出庫を 1 件ずつ読んで、倉庫ごとに集計を更新します。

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

[配列と辞書・集合の計測](https://github.com/Cerune-Lang/Cerune/blob/3d2d7a01926715961c94643545800eca9b9d3bea/experiments/timing/README.md#在庫の記録を追加して倉庫番号で引く)では、同じ 6 件を倉庫番号の昇順で渡します。登録のたびに合計を更新する方法と、検索したときに足す方法で、登録時間、検索時間、配列に使う容量を比べられます。

### 名前から行番号を探す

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

`by_name` は要素の名前と検索する文字列を比べ、名前が先なら負、一致なら 0、後なら正の数を返します。あらかじめ同じ順で並べておくと、`std:collections::ordered` の `equal_range_by` は二分探索で一致する範囲を返します。

`(3, 5)` は添字 3 と 4 の 2 件です。`symbols[first .. end]` を順に読むと、ソースの 3 行目と 10 行目だとわかります。`remove` は 0 件なので、挿入位置 3 が両端に入った `(3, 3)` になります。
