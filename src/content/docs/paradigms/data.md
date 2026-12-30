---
title: データ指向と宣言的な問い合わせ
description: 荷物の重さから該当する行を選び、荷物番号を元の順に読みます。同じ 5 行を配列と SQLite の両方で検索します。
sidebar:
  label: データ指向と問い合わせ
---

500 g を超える荷物の番号を、受け付けた順に印刷します。550 g の荷物が 2 個あります。どちらにどのラベルを貼るか分かるように、重さの条件を満たす荷物の位置を覚えておきます。

## よく読む値を列にまとめる

データ指向では、どの値をどの順に何度読むかを考えて、データの並べ方を決めます。[荷物 1 個の梱包](/paradigms/objects/)では、番号と重さが一緒にあると、梱包後も番号を引き継げます。今回はまず全件の重さを調べ、条件を満たしたときだけ番号を読みます。

| 添字 | 荷物番号 `ids` | 重さ `weights`（g） |
| --- | --- | --- |
| 0 | 42 | 500 |
| 1 | 23 | 550 |
| 2 | 71 | 700 |
| 3 | 88 | 480 |
| 4 | 15 | 550 |

番号の列と重さの列を、それぞれ 1 本の配列にします。どちらの配列でも、同じ添字は同じ荷物を指します。例えば、添字 1 の 550 g は番号 23、添字 4 の 550 g は番号 15 です。

```cerune title="style_columns.ceru"
import "std:collections::select" as select;

fn heavy(grams: i64) -> bool {
    return grams > 500;
}

ids: = [42, 23, 71, 88, 15];
weights: = [500, 550, 700, 480, 550];
rows: = select::positions_if(borrow weights, fn heavy);
print(rows);
print(array_len(rows));
for (i: i64 in borrow rows) {
    print(ids[i]);
}
```

```sh
cerune run style_columns.ceru
```

```text
[1, 2, 4]
3
23
71
15
```

Cerune v0.13.0 の [`positions_if`](/reference/collections/) は、先頭から順に重さを 1 回ずつ判定します。最初の行は一致した添字、次の行はその個数です。最後の 3 行が `ids` から読み出した荷物番号です。

`fn heavy` は関数を値として渡す書き方です。`positions_if<T>` の[型引数](/reference/generics/) `T` は、配列の要素と `heavy` の引数から `i64` に決まります。例えば品名を調べる場合は、文字列の配列と `fn(string) -> bool` 型の関数を渡せます。

`weights` だけを並べ替えると、番号と重さの対応が崩れます。重さ順に印刷する場合は、[添字を並べ替えて](/reference/collections/)から、同じ添字で両方の配列を読みます。

## 一部を渡すと添字はどこから始まるか

`borrow weights` を `borrow weights[2 .. 5]` に替えると、調べる重さは 700、480、550 g です。結果の添字は、渡した部分の先頭を 0 として `[0, 2]` になります。番号を印刷する式も `ids[i + 2]` に替えると、元の表の添字 2 と 4 を読み、71 と 15 が出ます。

## SQL で欲しい行と順序を伝える

宣言的な問い合わせでは、何を選び、どの順で受け取りたいかを書きます。次は SQLite でそのまま実行できる SQL です。`WITH` でこの問い合わせの中だけで使う表を作り、各行に元の添字 `pos` を持たせます。

```sql
WITH parcels(pos, id, grams) AS (
    VALUES (0, 42, 500), (1, 23, 550), (2, 71, 700),
           (3, 88, 480), (4, 15, 550)
)
SELECT id FROM parcels WHERE grams > 500 ORDER BY pos;
```

`WHERE` が重さの条件、`ORDER BY pos` が受付順を指定します。どの行から調べるかは SQLite が決めます。結果は上の例の最後の 3 行と同じ 23、71、15 です。最後の行を `SELECT COUNT(*) FROM parcels WHERE grams > 500;` に替えると、個数の 3 だけが返ります。

[Cerune から SQLite を使う](/reference/io/)ときは、[テーブル名を検索する例](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/sqlite/app/table_count.ceru)で `std:db` に渡す SQL と引数を確認できます。配列を使う場合は、[個数だけを求める方法と一致した値を残す方法](/paradigms/compare/)で必要な容量を比べられます。

## 倉庫番号から入出庫を調べる

同じ添字で 2 列を読む方法は、倉庫番号と入出庫の記録にも使えます。[公開版の配列の例](/reference/collections/#倉庫ごとに入出庫を数える)では、倉庫番号を昇順に並べ、12 番に一致する行を探します。その 2 行の増減は `2` と `-2` です。

入出庫のたびに集計するなら、[開発版の辞書と集合](/reference/development/#倉庫番号で在庫を調べる)を試せます。番号を一覧にするには集合に 12 を 1 回だけ残します。件数と増減も読みたいときは、辞書で 12 をキーにして `(2, 0)` を取り出せます。
