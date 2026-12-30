---
title: 複合型
description: 積型と直和型が表す情報、型が一致する条件、パターンによる値の取り出しと match の網羅性を説明します。
---

**複合型**は、複数の項目をまとめたり、値が取り得る状態を列挙したりして、一つの値として扱うための型です。どの項目が常に必要で、どの項目が特定の状態でだけ使えるかを型で表せます。

## 積型と直和型

**積型**の値には、各項目の値がすべてそろっています。**直和型**の値は、宣言した選択肢のうち一つと、その選択肢に付随する値を持ちます。

| 型 | 型の決まり方 | 値の読み方 |
| --- | --- | --- |
| [名前付き積型](/reference/product-types/) | `type` の宣言と型引数で決まる | フィールド名を指定する |
| [タプル](/reference/tuples/) | 要素の個数と各位置の型で決まる積型 | `._0`、`._1` などで読むか、分解束縛で左から順に名前を付ける |
| [直和型](/reference/enums-match/) | `enum` の宣言と型引数で決まる | `match` で選択肢を調べ、パターンで必要な値を取り出す |

同じ整数でも、[用途ごとに専用の型を作る](/reference/types/#名前付きの型と型の同一性)と、取り違えを型検査で検出できます。例えば `Grams` と `Kilograms` を、それぞれ `i64` のフィールドを一つ持つ積型として宣言します。`Grams` を受け取る関数に `Kilograms` を渡すと、その引数に診断が出ます。

v0.14.0 開発版では、既存の型に[別名](/reference/development/#型別名と型引数)を付けることもできます。`type Mass = i64;` と宣言すると、`Mass` と `i64` は同じ型を表します。`Mass` を受け取る関数には `i64` をそのまま渡せます。

## パターンと網羅性

`match` は対象の式を一度評価し、上から順に分岐を調べます。パターンの後に書く `if` 条件を**ガード**と呼びます。選択肢が一致したときにガードを評価し、`false` なら次の分岐に進みます。

すべての選択肢に実行できる分岐があることを**網羅性**と呼びます。Cerune は選択肢ごとにガードのない分岐を求めます。結果を値として使う `match` 式では、各分岐が返す値の型もそろえます。

## 直和型のパターン照合とタプルの戻り値

倉庫 12 に荷物 12 が届きました。`Parcel` は荷物番号、倉庫番号、計量状況を持つ積型です。計量状況を表す直和型 `Weight` では、計量済みの `Measured` だけが重さ `grams` を持ちます。次のコードを `types_compounds.ceru` に保存し、公開版 v0.13.0 で実行します。

```cerune title="types_compounds.ceru"
type WarehouseId { value: u64 }
type ParcelId { value: u64 }
enum Weight { Pending, Measured { grams: i64 } }
type Parcel { id: ParcelId, warehouse: WarehouseId, weight: Weight }

fn ticket(parcel: Parcel) -> (ParcelId, string) {
    label: = match parcel.weight {
        Weight::Pending {} => "weigh",
        Weight::Measured { grams: g } if g > 500 => "heavy",
        Weight::Measured { grams: _ } => "standard",
    };
    return (parcel.id, label);
}

parcel: = Parcel {
    id: ParcelId { value: 12u64 },
    warehouse: WarehouseId { value: 12u64 },
    weight: Weight::Measured { grams: 550 },
};
(id, label): = ticket(parcel);
print(id.value);
print(label);
```

```sh
cerune run types_compounds.ceru
```

```text
12
heavy
```

`ticket` は荷札に印刷する荷物番号と指示をタプルで返します。`(id, label): = ticket(parcel);` はその 2 要素に名前を付けます。`grams: g` で取り出した 550 は `g > 500` を満たすので、指示は `heavy` です。

### 分岐の選択

元のコードで `weight` の値を次のように変え、指示を確認します。

| `weight` の値 | 指示 | 選ばれた理由 |
| --- | --- | --- |
| `Weight::Measured { grams: 500 }` | `standard` | ガードが偽なので次の `Measured` に進む。`grams: _` は重さを読み飛ばす |
| `Weight::Pending {}` | `weigh` | 計量前を表す最初の分岐に一致する |

### 型検査の診断

- 元のコードから `"standard"` の行を消すと、7 行目の `match` に `missing variants: Measured` と出ます。500 g 以下の荷物にも指示を返せるように、この行を戻します。
- 12 行目を `return (parcel.warehouse, label);` にすると、`12:13` に `expects ParcelId, found WarehouseId` と出ます。診断の `_0` はタプルの先頭です。ここに `parcel.id` を置くと、宣言した戻り値の型に一致します。
