---
title: オブジェクト指向で荷物の値と操作を考える
description: 荷物番号を保って梱包後の重さを計算します。公開版の型と関数をモジュールにまとめ、開発版のドットを使った呼び出しと比べます。
sidebar:
  label: オブジェクト指向
---

[5 個の荷物](/paradigms/overview/)のうち、先頭の 500 g の荷物に 50 g の梱包材を足します。荷物番号は 42 のままです。500 g を超えるかどうかは、梱包の前後でどう変わるでしょうか。

オブジェクト指向では、扱う対象ごとに、どんな情報を持ち、どんな操作を提供するかを考えます。ここでは荷物が番号と重さを持ちます。荷物 1 個に対する操作は「梱包する」「重さを判定する」の二つです。

## 荷物を受け取って新しい荷物を返す

Cerune v0.13.0 では、[名前付き積型](/reference/product-types/) `Parcel` に番号と重さをまとめます。二つの操作はどちらも `Parcel` を第 1 引数に取る関数です。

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

`pack` の[更新式](/reference/product-types/)は、`..parcel` で元の値をコピーし、`grams` だけを置き換えます。`packed` も `original` も番号は 42 です。梱包後に両方を表示すると、元の重さ 500 g と新しい重さ 550 g を読み比べられます。

`is_heavy` に判定をまとめておくと、ラベル印刷と料金計算の両方で同じ規則を使えます。ここで先頭の荷物を `packed` に替えると、5 個のうち基準を超える荷物は 3 個から 4 個に増えます。

## モジュールから使える操作を決める

ほかのファイルでも使うには、型と二つの関数の定義を `packing.ceru` に移します。それぞれの宣言の先頭に `pub` を付け、元のファイルの先頭に `import "packing.ceru" as packing;` と書きます。呼び出す側で次の名前を使います。

| 目的 | 元の名前 | 読み込み後 |
| --- | --- | --- |
| 荷物を作る | `Parcel` | `packing::Parcel` |
| 梱包する | `pack` | `packing::pack` |
| 判定する | `is_heavy` | `packing::is_heavy` |

[モジュール](/reference/modules/)では、内部でだけ使う補助関数は `pub` を省いて定義できます。v0.13.0 の `pub type` は全フィールドを公開します。呼び出し側でも重さを指定して荷物を作れるので、重さの検査が必要なら、どの入力をどこで調べるかも決めておきます。

## 開発版で値から操作を続けて書く

[v0.14.0 開発版のドットを使う呼び出し](/examples/preview/#ドットの前に最初の引数を書く)では、最初の 1 ファイルの例で `is_heavy(pack(original, 50))` を `original.pack(50).is_heavy()` と書けます。どちらも先に `pack` が荷物を返し、次に `is_heavy` がその荷物を受け取って `true` を返します。

`packed.grams` はフィールドの読み取りです。`packed.is_heavy()` では、通常の呼び出しと同じ規則で[関数名を探し](/internals/components/#name-resolution)、`is_heavy(packed)` を実行します。箱には異なる判定を使いたい場合、`box_is_heavy` のように関数に固有の名前を付けます。型に応じて同名のメソッドを選ぶ機能は検討段階です。
