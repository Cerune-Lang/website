---
title: v0.14.0 開発版の例
description: 開発中のインデント記法、map と fold、空の配列、ドットを使う関数呼び出し、整数のゼロ埋めを試します。
---

:::caution[開発版が必要です]
インデント記法、`map` と `fold`、`array_empty`、ドットを使う関数呼び出し、整数のゼロ埋めは **v0.14.0 に向けて開発中**です。公開版 v0.13.0 では[在庫検索を3通りに書く例](/examples/recipes/)を試せます。
:::

## ソースから開発版を実行する

Git と Rust（Cargo を含む）を用意します。Windows では MSVC と Windows SDK も使います。初めてソースを取得する場合は、作業用のフォルダーで次のコマンドを実行します。

```sh
git clone https://github.com/Cerune-Lang/Cerune.git
cd Cerune
```

このページの例は [開発版 `6e2e045d`](https://github.com/Cerune-Lang/Cerune/tree/6e2e045dca98df54045f87c18f12228b07f1c404) で確認しました。`Cargo.toml` があるフォルダーで次のコマンドを実行し、`cerune fmt` の説明に `--blocks` があることを確認します。

```sh
cargo run --locked --bin cerune -- --help
```

`cargo run --locked --bin cerune --` は、インストール済みの公開版をそのままにして、手元のソースから Cerune をビルドして実行します。最後の `--` に続く部分が Cerune への指示です。以下では、試したいプログラムをコード欄のファイル名で `Cargo.toml` と同じ場所に保存します。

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

## 波括弧とインデントを切り替える

`fn` で名前を付けた関数や `if`・`else if`・`else`・`while`・`for` の文では、行末に `:` を置き、次の行から空白で字下げできます。文末の `;` は残し、`else` は対応する `if` と同じ位置にそろえます。

上のプログラムの `wrap` はクロージャで、戻り値を `if` 式で選びます。クロージャと `if` 式、`match`、空のブロック `{}` には波括弧を使います。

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

`examples/` には入力を変えたプログラムがあります。1つ目は複数の箱をまとめて量り、合計は 1650 g です。2つ目は点を `(10, 20)` から `(15, 22)` に動かします。3つ目は `packet=0007 flags=0x0a delta=-003` と表示します。

```sh
cargo run --locked --bin cerune -- run examples/parcel_totals.ceru
cargo run --locked --bin cerune -- run examples/point_path.ceru
cargo run --locked --bin cerune -- run examples/packet_log.ceru
```
