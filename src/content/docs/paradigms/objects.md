---
title: オブジェクト指向と型に対する操作
description: 対象が持つ情報と操作を型と関数で表し、値の更新、モジュールの公開範囲、開発版での関数名の解決を学びます。
sidebar:
  label: オブジェクト指向
---

**オブジェクト指向**では、扱う対象ごとに、どんな情報を持ち、どんな操作を提供するかを考えます。例えば、ある操作の前後で変えてよい値と、保ちたい値を決めます。操作に名前を付けておくと、呼び出し側は変更の手順を毎回書かずに済みます。

Cerune v0.13.0 では、対象の情報を[名前付き積型](/reference/product-types/)のフィールドにまとめます。その型の値を引数に取る関数で操作を表し、型と関数を同じモジュールから公開できます。

## 値の更新とコピー

荷物の番号は梱包後も保ち、重さには梱包材の分を加えます。`Parcel` に番号と重さを持たせ、`pack` は梱包後の値を返し、`is_heavy` は 500 g を超えるか判定します。どちらも第 1 引数に `Parcel` を受け取ります。

```cerune title="style_parcel.ceru"
type Parcel {
    id: i64,
    grams: i64,
}

fn pack(parcel: Parcel, extra: i64) -> Parcel {
    return Parcel { ..parcel, grams: parcel.grams + extra };
}

fn is_heavy(parcel: Parcel) -> bool {
    return parcel.grams > 500;
}

original: = Parcel { id: 42, grams: 500 };
packed: = pack(original, 50);
print((original.id, original.grams, is_heavy(original)));
print((packed.id, packed.grams, is_heavy(packed)));
```

```sh
cerune run style_parcel.ceru
```

```text
(42, 500, false)
(42, 550, true)
```

`pack` の更新式は、`..parcel` で元の値をコピーし、`grams` だけを置き換えます。`original` と `packed` はどちらも番号 42 の荷物を表します。二つの値を手元に残しておくと、梱包前の 500 g と梱包後の 550 g を比較できます。[VM の命令列](/internals/vm/#フィールドの参照と更新式)では、`pack` が番号を引き継いで重さを計算する過程を追えます。

ラベル印刷と料金計算で同じ `is_heavy` を呼べば、基準を変えるときに直す比較式は 1 か所です。[個数を数える例](/paradigms/overview/)の先頭の荷物を梱包すると、基準を超える荷物は 3 個から 4 個に増えます。

## モジュールで公開する型と関数

ほかのファイルからも使うには、型と二つの関数の定義を `packing.ceru` に移します。それぞれの宣言の先頭に `pub` を付け、元のファイルの先頭に `import "packing.ceru" as packing;` と書きます。呼び出し側で使う名前は次のようになります。

| 目的 | 定義した名前 | 読み込み後 |
| --- | --- | --- |
| 荷物を作る | `Parcel` | `packing::Parcel` |
| 梱包する | `pack` | `packing::pack` |
| 判定する | `is_heavy` | `packing::is_heavy` |

[モジュール](/reference/modules/)の内部だけで使う補助関数は `pub` を省いて定義できます。v0.13.0 の `pub type` はすべてのフィールドを公開します。呼び出し側でも `grams` を直接指定して荷物を作れるため、重さの範囲を検査するなら、外部から値を受け取る各所で同じ検査関数を使う方法があります。

## 開発版のドット記法と関数の呼び出し

[v0.14.0 開発版のドット記法](/examples/preview/#ドット記法と関数の第-1-引数)では、ドットの前の式を一度評価し、結果を関数の第 1 引数に渡します。続く引数は左から順に評価します。最初の 1 ファイルの例では、次のように読めます。

| 書き方 | 実行する操作 |
| --- | --- |
| `packed.grams` | フィールド `grams` を読む |
| `packed.is_heavy()` | `is_heavy(packed)` を呼ぶ |
| `original.pack(50).is_heavy()` | `is_heavy(pack(original, 50))` を実行して `true` を返す |

関数名は通常の呼び出しと同じ規則で探します。例えば箱に別の判定を使う場合は、`box_is_heavy` のように関数名を変えて呼び先を指定します。受け取る値の型に応じて同名のメソッドを選ぶ機能は検討段階です。

## 型に合わせた操作の組

**v0.14.0 開発版**の[配送伝票の例](/examples/preview/#配送伝票の個数と総重量)では、箱ごとに重さを記録した便と、同じ重さの箱をまとめて記録した便を扱います。どちらの伝票にも、箱の個数と総重量を書きます。便ごとに計算方法を選べるように、二つの関数を `BatchOps` のフィールドに入れます。

```cerune
type BatchOps<T: Record> {
    count: fn(borrow T) -> i64,
    grams: fn(borrow T) -> i64,
}

fn manifest<T: Record>(borrow batch: T, ops: BatchOps<T>) -> (i64, i64) {
    return (invoke(ops.count, borrow batch), invoke(ops.grams, borrow batch));
}
```

`manifest` を呼ぶ側で、その便の記録に合わせて `ops` を用意します。[`T: Record`](/reference/generics/#名前付き積型を受け取る制約) の `T` には便の記録を表す型が入ります。`BatchOps<T>` の二つの関数は、どちらも同じ型の値を借ります。

- `Batch<i64>` は 1 箱に 1 行です。`count` には、配列の長さを返す `fn count::<i64>` を入れます。
- `GroupedBatch` は 1 行に複数の箱を記録できます。`count` には、各行の `boxes` を足す `fn count_boxes` を入れます。

新しい記録形式を追加するときも、個数と重さを求める関数を用意すれば、`manifest` で同じ順に伝票を作れます。例えば `GroupedBatch` 用の `count` に `fn count::<i64>` を入れると、コンパイラが借りる型の違いをその欄で指摘します。
