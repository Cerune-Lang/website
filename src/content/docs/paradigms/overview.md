---
title: プログラミングパラダイムの選択と組み合わせ
description: 命令型と手続き型を出発点に、関数やデータの扱い方を組み合わせる方法と、どの書き方にも共通する型や評価順の規則を学びます。
sidebar:
  label: マルチパラダイムと手続き
---

**プログラミングパラダイム**とは、計算をどのように表すかについての考え方です。途中で変わる値に注目するなら、初期値と更新の手順を決めます。何度も使う処理に注目するなら、どの手順に名前を付け、何を引数で受け取るかを決めます。

一つのプログラムで複数の考え方を組み合わせられる言語を**マルチパラダイム言語**と呼びます。Cerune では、関数の中でループを使い、そのループで呼ぶ判定関数を引数として受け取れます。どの書き方にも、引数の型を確かめる規則や、式を評価する順序が共通して適用されます。

## 命令型と手続き型

プログラムがある時点で保持している変数の値などを**状態**と呼びます。**命令型**では、いつ、どのように状態を更新するかを順に書きます。Cerune では `mut` を付けた変数に初期値を与え、代入で値を更新できます。`if` で実行する文を選び、`for` で処理を繰り返します。

**手続き型**では、一連の手順に名前を付け、必要な入力を引数で渡して呼び出します。Cerune では `fn` で関数を定義し、計算結果を `return` で返します。呼び出し側は、入力と戻り値の型を知っていれば、同じ手順を異なる入力に使えます。

## 反復と状態の更新

500 g を超える荷物の個数を求めます。途中で覚えておく値は、ここまでに条件を満たした個数です。数える手順を `count_heavy` という関数にまとめます。次のコードを `style_count.ceru` に保存し、同じフォルダーで [公開版 v0.13.0](/guide/getting-started/) を使って実行します。

```cerune title="style_count.ceru"
fn count_heavy(borrow weights: [i64]) -> i64 {
    mut count: i64 = 0;
    for (grams: i64 in borrow weights) {
        if grams > 500 {
            count = count + 1;
        }
    }
    return count;
}

weights: = [500, 550, 700, 480, 550];
print(count_heavy(borrow weights));
```

```sh
cerune run style_count.ceru
```

```text
3
```

`count` の初期値は 0 です。`for` が先頭から重さを一つ読むたびに、`if` が `count = count + 1` を実行するか決めます。

| 読んだ重さ（g） | 500 | 550 | 700 | 480 | 550 |
| --- | --- | --- | --- | --- | --- |
| `grams > 500` | `false` | `true` | `true` | `false` | `true` |
| ここまでの個数 | 0 | 1 | 2 | 2 | 3 |

`if` の閉じ波括弧の直後、まだ `for` の中に `print(count);` を入れると、表の最後の行を順に確認できます。ループを抜けると、呼び出し側が戻り値の `3` をもう一度表示します。`>` を `>=` に変えると、先頭の 500 g も数えて 4 個になります。

## 関数の引数と再利用

`count_heavy` の中で宣言した `count` は、呼び出すたびに 0 から始まります。最後の行で渡す引数を `borrow weights[2 .. 5]` に変えてみましょう。関数は呼び出し中だけ[配列の指定範囲を借りて](/reference/arrays/)読みます。添字 2 から 5 の手前までの 700、480、550 g が対象になり、結果は 2 個です。

この例では、手続き型の関数の中に命令型のループがあります。さらに判定の基準を呼び出しごとに変えるなら、判定を関数として渡す方法も使えます。

## 目的に合わせた組み合わせ

| 設計するときの問い | Cerune で使える書き方 |
| --- | --- |
| 同じ手順で判定だけを変えるには | [関数型と式指向](/paradigms/functions/)で、判定を関数として渡し、その結果から足す値を選ぶ |
| 一つの対象について、どの値と操作を用意するか | [オブジェクト指向](/paradigms/objects/)の考え方を使い、型とその型を受け取る関数をまとめる |
| 記録の形式が変わっても同じ手順で配送伝票を作るには | v0.14.0 開発版で、[記録を借りて箱の数と総重量を求める二つの関数](/paradigms/objects/#型に合わせた操作の組)を選んで渡す |
| 多くの行から必要な値を取り出すには | [データ指向と問い合わせ](/paradigms/data/)で、列の並べ方や選択条件、結果の順序を決める |
| 待ち時間に進められる仕事や、同時に計算できる部分はどこか | [並行処理と並列処理](/paradigms/concurrency/)で、通信の進み具合を調べたり、独立した計算を複数のワーカーに任せたりする |
| 入力があらかじめ決まっているとき、どこまで計算できるか | ラベルの枚数から、必要な用紙の枚数を[コンパイル時に計算する](/reference/constants/) |
| 結果をどこまで保存するか | [集計方法とメモリ](/paradigms/compare/)で、個数を返すループと一致した要素を返す関数を比べる |

## 在庫の増減を 5 通りに集計する

入庫を正、出庫を負として、倉庫ごとに件数と増減の合計を求めます。[共通の入力](https://github.com/Cerune-Lang/Cerune/blob/7ef92ea4eb12f1c32907ccbf2e1298dc74bc088b/examples/inventory/stock.ceru)では、10 番の倉庫に 4 個入庫し、3 個出庫した後、8 個入庫しました。

| 記録の順番 | 1 | 2 | 3 | 4 | 5 | 6 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 倉庫番号 | 10 | 4 | 12 | 10 | 12 | 10 |
| 増減 | +4 | +1 | +2 | −3 | −2 | +8 |

**v0.14.0 開発版**で、[在庫のプロジェクト](https://github.com/Cerune-Lang/Cerune/tree/7ef92ea4eb12f1c32907ccbf2e1298dc74bc088b/examples/inventory)を含む Cerune のソースを使います。`Cargo.toml` のある場所で、最初に `fold` を試しましょう。各行を読みながら、ここまでの件数と合計を次の計算へ渡します。

```sh
cargo run --locked --bin cerune -- run-vm examples/inventory/fold.ceru --array-heap-limit 0
```

```text
(10, true, Some{value: (3, 9)})
(4, true, Some{value: (1, 1)})
(11, false, None{})
(12, true, Some{value: (2, 0)})
```

各行には倉庫番号、記録の有無、集計結果が並びます。11 番は記録が 0 件なので `None` です。12 番は 2 件の増減が打ち消し合い、`Some` に `(2, 0)` が入ります。

| 作例 | 10 番の合計 9 を求める手順 |
| --- | --- |
| [ループ](https://github.com/Cerune-Lang/Cerune/blob/7ef92ea4eb12f1c32907ccbf2e1298dc74bc088b/examples/inventory/loop.ceru) | 1、4、6 行目で `stock::record(total, row.change)` を呼び、合計が 4、1、9 と変わる |
| [値から始める呼出し](https://github.com/Cerune-Lang/Cerune/blob/7ef92ea4eb12f1c32907ccbf2e1298dc74bc088b/examples/inventory/receiver.ceru) | `total.stock::record(row.change)` で同じ関数の第 1 引数に `total` を渡す |
| [関数を渡す `fold`](https://github.com/Cerune-Lang/Cerune/blob/7ef92ea4eb12f1c32907ccbf2e1298dc74bc088b/examples/inventory/fold.ceru) | 10 番を覚えた `step` を 6 回呼び、一致した行で加算する |
| [列ごとの配列](https://github.com/Cerune-Lang/Cerune/blob/7ef92ea4eb12f1c32907ccbf2e1298dc74bc088b/examples/inventory/columns.ceru) | 倉庫番号の列を調べ、増減の列は添字 0、3、5 だけを読む |
| [条件を指定する `filter`](https://github.com/Cerune-Lang/Cerune/blob/7ef92ea4eb12f1c32907ccbf2e1298dc74bc088b/examples/inventory/filter.ceru) | 6 行を判定し終えてから、選んだ 3 行を順に加算する |

次のコマンドで、5 本を 4 種類の実行器で動かし、同じ 4 行が出ることを確認できます。

```sh
cargo run --locked --bin cerune -- project test --manifest examples/inventory/Cerune.toml --tests examples/inventory/Cerune.test.toml --allow-read examples/inventory
```

`fold` は固定長配列を借りるので、動的配列の上限が 0 バイトでも集計できます。選んだ行を後から表示するなら、`filter` で配列に残せます。10 番では作業用の 3 行と戻り値の 3 行に 1 行 16 バイトずつ、計 96 バイトが必要です。[5 本の実行記録と計測結果](https://github.com/Cerune-Lang/Cerune/blob/7ef92ea4eb12f1c32907ccbf2e1298dc74bc088b/docs/design/inventory-paradigms.ja.md)で、4 回の問い合わせを通じて `filter` が 6 行を配列に入れ、返すときに 6 行をコピーしたことを確認できます。

## コンパイル時間と実行時間

「同じ 4 件の答えを出す」場合でも、ソースから毎回作り直すときと、作ったプログラムを繰り返し実行するときでは、測りたい時間が変わります。

計測用の `measure` と集計用の `summary` が出力する CSV には、次の項目があります。

| 比べたいこと | 計測する範囲 |
| --- | --- |
| 5 通りの書き方で準備にかかる時間 | `build` で読込み、型検査、各中間表現の生成を調べる |
| コンパイル済みのプログラムを実行する時間 | `run` で実行前の検査から出力文字列を受け取るまでを測る |
| 4 件をまとめて照会するプログラムを作り、1 回実行する時間 | `total` でその経路の生成と実行を足す。VM なら HIR から直接バイトコードを作る |

`measure` の出力を `summary` に渡すと、同じ回の準備と実行にかかった時間を足した `total` も確認できます。

開発版のソースで次のコマンドを実行すると、波括弧と字下げで書いた 2 通りのプログラムについて、SSA の変換記録と出力を照合できます。

```sh
cargo run --locked --release --example inventory_stages -- check
```

`check` の `copies` は、最適化で取り除いたコピー命令の数です。ループを使う `loop` では 527 命令のうち 183 個を取り除けます。命令が減ると、実行時間も短くなるでしょうか。

SSA の実行器は、コピー除去を再現して変換結果を確かめます。同じ SSA を繰り返し使うなら、Rust API の `ssa_executor::prepare` で先に検証できます。計測用の `validation` は、検証だけにかかる時間、毎回検証して実行する時間、検証済みの命令列を再実行する時間をそれぞれ測ります。

```sh
cargo run --locked --release --example inventory_stages -- validation | cargo run --locked --release --example inventory_stages -- summary
```

表の左から順に、`phase` が `validate`、`run`、`prepared` の行を使います。次の数値は、上のコマンドを 3 回実行し、各欄の `median_ns` の中央の値を 100 万で割ってミリ秒に換算したものです。

| `loop` の実測例 | 検証のみ | 毎回検証して実行 | 検証後の再実行 |
| --- | ---: | ---: | ---: |
| 元の SSA | 0.629 ms | 1.010 ms | 0.393 ms |
| コピー除去後 | 0.892 ms | 1.240 ms | 0.314 ms |

この例では、コピー除去で再実行が速くなり、変換の確認にはより長い時間がかかりました。CLI の `run-mir --ssa` は毎回検証します。測定環境と集計方法は[在庫のベンチマーク](https://github.com/Cerune-Lang/Cerune/blob/7ef92ea4eb12f1c32907ccbf2e1298dc74bc088b/experiments/timing/inventory_stages/README.md#検証と再実行の測定例)で確認できます。

## 型と表記の規則

[型システム](/types/overview/)は、どんな値を渡せるかを決めます。`count_heavy` は `i64` の要素を読み、個数を `i64` で返します。[構文プロファイル](/syntax/overview/)は、宣言や条件にどの表記を使えるかを決めます。既定の設定では `let weights: infer = [500, 550, 700, 480, 550];` と書いても、推論される型と 5 個を調べる順序は同じです。

処理の書き方を変えたら、同じ入力で結果を確かめます。例えば [テスト用の設定](/guide/projects/#アプリの実行とテストの期待値)に期待する出力を記録しておけば、比較を関数に移した後も 3 個と数えられるか確認できます。
