---
title: 関数型とジェネリクス
description: 関数を値として渡すときの型、データや関数から型引数を推論する規則、型パラメーターに付ける制約を説明します。
---

**関数型**は、関数が受け取る引数の型と順序、戻り値の型を表します。**ジェネリクス**は、型を引数にして関数や型を定義する仕組みです。組み合わせると、データの型と処理する関数を呼び出す側で選び、同じ手順を再利用できます。

## 関数の値と呼び出し

`fn(i64) -> bool` は、`i64` を一つ受け取り、`bool` を返す関数の型です。この型の引数には、型が一致する名前付き関数やクロージャを渡せます。**クロージャ**は、作成時に周囲の変数から値を取り込む無名関数です。例えば、重さの上限をあらかじめ取り込んだクロージャなら、呼び出し時の引数は重さ一つで済みます。

| 書き方 | 意味 |
| --- | --- |
| `fn test` | 名前付き関数 `test` を[関数の値](/reference/functions/)として取り出す |
| `test(x)` | 名前を指定して関数を呼び出す |
| `invoke(f, x)` | 変数や引数 `f` が持つ関数を呼び出す |

公開版 v0.13.0 で `fn test` と書くには、`test` を引数の型が決まった値渡しの関数として定義します。プログラムの入口 `main` は対象外です。ジェネリック関数、`borrow` 引数を取る関数、外部関数を使う場合は、引数を値で受け取る Cerune の関数を用意し、その中から目的の関数を呼びます。

## 引数の渡し方と関数型

v0.14.0 開発版では、ジェネリック関数に[型と長さを指定して渡す](/reference/development/#型と長さを指定した関数値)ことも、[引数を借りる関数を渡す](/reference/development/#引数を借りる関数値)こともできます。引数ごとに `borrow` の有無が関数型に含まれます。

例えば、`type Parcel { weights: [i64] }` で荷物に品物の重さを記録します。関数 `f` の型を見ると、どのように荷物や重さを渡すかが分かります。

| 関数 `f` の型 | 呼び出し | 関数が受け取るもの |
| --- | --- | --- |
| `fn(Parcel) -> i64` | `invoke(f, parcel)` | 配列を含めた荷物のコピー |
| `fn(borrow Parcel) -> i64` | `invoke(f, borrow parcel)` | 呼び出し中だけ読める元の荷物 |
| `fn(borrow [i64]) -> i64` | `invoke(f, borrow parcel.weights[1 .. 3])` | 元の配列の添字 1 と 2 にある要素 |

関数を保存するフィールドが `fn(borrow Parcel) -> i64` 型なら、引数を `borrow parcel: Parcel` と宣言した関数を入れます。`parcel: Parcel` と宣言した関数を入れると、コンパイラがそのフィールドで型の違いを指摘します。

二次元配列から数行を借りる場合も、関数型から各行の長さが分かります。`fn(borrow [[i64; 2]]) -> i64` は各行に整数が 2 個ある配列を受け取ります。`fn(borrow [[i64]]) -> i64` なら、各行が動的配列なので、行ごとに長さを変えられます。関数値が並ぶ配列を借りる場合は、その配列を読む関数を名前で直接呼びます。

## 型パラメーターと型引数

宣言に書く `T` を**型パラメーター**、呼び出しで `T` に当てはめる型を**型引数**と呼びます。例えば `fn(T) -> bool` の `T` が `string` なら、関数は文字列を一つ受け取ります。同じ定義を複数の型に適用できる性質を**パラメトリック多相性**と呼びます。

- 一つの呼び出しでは、同じ `T` が現れるすべての位置で型をそろえます。コンパイラは、渡したデータの型や関数の引数と戻り値の型から `T` を推論します。
- 型を明示するときは `::<...>` に型引数を宣言順で指定します。コンパイラは[使われる型ごとに関数を具体化](/internals/components/#generics)して本体を検査します。
- [型の制約](/reference/generics/)を付けると、推論と明示指定のどちらにも適用されます。`T: Integer` は整数型、`T: Float` は浮動小数点型、`T: Number` はその両方を受け付けます。v0.14.0 開発版の [`T: Record`](/reference/generics/#名前付き積型を受け取る制約) は名前付き積型を受け付けます。

v0.14.0 開発版の [`try_zip_fold<L, R, A>`](/reference/collections/#行と列の集計) では、左右の列から `L` と `R` を、初期値から `A` を推論できます。[箱の重さの例](/paradigms/compare/#行と列から重さを求める)では、箱数が `u8`、1 箱の重さと合計が `i64` です。集計する関数 `weigh_group` は合計、箱数、1 箱の重さの順に受け取るので、`fn(A, L, R) -> A` は `fn(i64, u8, i64) -> i64` になります。

### 戻り値からエラーの型を推論する

v0.14.0 開発版の [`try_fold` と `try_fold_rows`](/reference/collections/#最初のエラーで集計を終える) では、集計する関数の戻り値 `Result<A, E>` からエラーの型 `E` が分かります。[ニューラルネットワークの層をつなぐ例](https://github.com/Cerune-Lang/Cerune/blob/5fcfcd158f0c0a5e4921acf11ed5ddc01137b5a2/examples/layer_chain.ceru)で `transform::try_fold_rows(borrow layers, start, fn connect)` の型引数を確認します。

| 型パラメーター | 推論した型 | 手がかり |
| --- | --- | --- |
| `T` | `Layer` | 配列 `layers` の 1 行を `connect` が `borrow layer: Layer` で受け取る |
| `A` | `Chain` | 初期値 `start` と、`connect` が `Ok` に入れて返す集計値 |
| `E` | `Mismatch` | `connect` の戻り値の型 `Check` は `res::Result<Chain, Mismatch>` の別名 |

後半の 2 層を `borrow layers[2 .. 4]` で渡すと、入力数と出力数が `2 → 3 → 1` とつながります。`Ok` の `parameters: 13` は 2 層の重みとバイアスの個数を足した結果です（9 個 + 4 個）。全体を渡すと、最初の層の出力は 3 個、次の層の入力は 4 個です。`Err` の `Mismatch` には `index: 1`、`expected: 3`、`actual: 4` が入ります。

`fn connect` の引数で `borrow` を省くと、行を値で受け取る関数になります。`try_fold_rows` が求めるのは行を借りる関数なので、コンパイラは渡した `fn connect` を指して両方の型を示します。診断の `std:result::Result` は、標準モジュール `std:result` で宣言した `Result` を表します。

[ループと `try_fold_rows` の計測](https://github.com/Cerune-Lang/Cerune/blob/5fcfcd158f0c0a5e4921acf11ed5ddc01137b5a2/experiments/timing/README.md#借りた行の検査を途中で終える)では、同じ入力を使って、関数を直接呼ぶ場合と関数値を渡す場合の実行時間を比べます。どちらも 4 層のパラメーターを 216 バイトに収めたまま、接続の誤りを最初の 1 件で返せます。

[荷物の重さを調べる例](/paradigms/compare/#集計を途中で終える条件)では、最初のエラーまでに調べた値を確かめられます。

## 判定関数と型引数の推論

`both` は二つの値が同じ条件を満たすかを調べます。`first`、`second`、判定関数 `test` が受け取る値はすべて `T` 型です。次のコードを `types_functions.ceru` に保存し、公開版 v0.13.0 で実行します。

```cerune title="types_functions.ceru"
fn both<T>(first: T, second: T, test: fn(T) -> bool) -> bool {
    return invoke(test, first) && invoke(test, second);
}

fn is_heavy(grams: i64) -> bool {
    return grams > 500;
}

fn has_code(code: string) -> bool {
    return code != "";
}

print(both(550i64, 700i64, fn is_heavy));
print(both("A12", "", fn has_code));
```

```sh
cerune run types_functions.ceru
```

```text
true
false
```

| 渡した値 | 推論した `T` | 判定関数の型 | 結果 |
| --- | --- | --- | --- |
| `550i64` と `700i64` | `i64` | `fn(i64) -> bool` | どちらも 500 g を超えるので `true` |
| `"A12"` と `""` | `string` | `fn(string) -> bool` | 2 件目の伝票コードが空なので `false` |

最初の呼び出しは `both::<i64>(550, 700, fn is_heavy)` とも書けます。`fn is_heavy` は関数の値で、`is_heavy(550)` は判定結果の `true` です。

### 型引数の不一致と制約違反

元のコードに次の変更を一つずつ加えて、診断を確認します。

- 13 行目の `fn is_heavy` を `fn has_code` に替えると、`13:28` に `conflicting arguments for T` と出ます。重さからは `i64`、判定関数の引数からは `string` が求まるためです。
- 宣言の `both<T>` を `both<T: Number>` に替えると、伝票コードを渡す 14 行目で `T requires Number, found string` と出ます。

### 判定の評価順

元のコードで `550i64` を `500i64` に替えると、`invoke(test, first)` が `false` を返します。`&&` の[短絡評価](/how/evaluation/)により、最初の判定が `true` のときだけ 2 回目の判定を行います。`is_heavy` の `return` の直前に `print(grams);` を加えると、表示される重さは 500 だけです。

v0.14.0 開発版では、コンパイラがプログラム全体で値として使う関数を型ごとに調べます。候補が一つで、周囲から取り込む変数がないときは、`invoke` の補助関数が引数をその関数に直接渡します。

この例で `fn(i64) -> bool` の候補は `is_heavy` だけです。`both` から `is_heavy` を呼んだときの[呼び出しの深さ](/cli/overview/#停止理由と上限)は 2 です。[実行トレース](/cli/trace/)には、最初の判定で `is_heavy` を呼んだ位置として `invoke(test, first)` が記録されます。
