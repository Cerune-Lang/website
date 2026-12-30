---
title: 荷札に使う複合型
description: 荷物の記録を名前付き積型で作り、計量前と計量後を直和型で表します。荷札に印刷する番号と指示をタプルで返します。
---

倉庫 12 に荷物 12 が届きました。荷札には荷物番号と作業の指示を印刷します。まだ重さを量っていない荷物には、計量を指示しましょう。

## 荷物の記録から荷札を作る

次のコードを `types_compounds.ceru` に保存し、公開版 v0.13.0 で実行します。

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

| 必要な情報 | 選んだ型と理由 |
| --- | --- |
| 荷物番号・倉庫番号・計量状況のすべて | [名前付き積型](/reference/product-types/) `Parcel` にまとめる。`parcel.id` のように項目名で読める |
| 「計量前」「計量済み」のどちらか | [直和型](/reference/enums-match/) `Weight` の選択肢を `enum` で宣言する。`Measured` のときだけ `grams` がある |
| 印刷に使う 2 項目 | [タプル](/reference/tuples/) `(ParcelId, string)` で返す。受け取る側で順に `id`、`label` と名付ける |

## 500 g ちょうどならどの指示になるか

`match` は上から順に調べます。`grams: g` で重さを取り出し、`g > 500` を満たせば `"heavy"` を選びます。荷物の `grams: 550` を `grams: 500` にすると、条件が偽になり、次の行で `"standard"` を選びます。`_` は重さの値を読み飛ばす印です。

この `"standard"` の行を消すと、7 行目の `match` で `missing variants: Measured` と報告されます。500 g 以下の荷物に出す指示も必要だからです。行を戻し、`Weight::Measured { grams: 500 }` を `Weight::Pending {}` に替えると、今度は `weigh` と出ます。未計量の荷物は `Pending` だけで表せます。

## 同じ 12 でも取り違えに気付けるか

12 行目を `return (parcel.warehouse, label);` に変えて実行します。`12:13` は `parcel.warehouse` を指し、`expects ParcelId, found WarehouseId` と出ます。`_0` はタプルの先頭です。`parcel.id` に戻すと、荷札が求める荷物番号を渡せます。

[番号ごとに専用の型を作る](/reference/types/#番号の取り違えを防ぐ)と、フィールドが同じでも宣言した型名で区別できます。単位にも応用できます。`Grams` と `Kilograms` で整数を一つずつ包めば、グラムを受け取る関数にキログラムを渡した箇所を検出できます。

[v0.14.0 開発版の型の別名](/reference/development/#型に名前を付ける)で `type Mass = i64;` と書くと、`Mass` は `i64` と同じ型です。引数に `i64` をそのまま渡せるので、重さを扱う箇所を名前で示したいときに使えます。

[型の選び方](https://github.com/Cerune-Lang/Cerune/blob/master/docs/design/type-choices.ja.md)では、倉庫番号を渡して倉庫の場所を調べる例も試せます。次は[重さと伝票コードを同じ関数で調べます](/types/functions/)。
