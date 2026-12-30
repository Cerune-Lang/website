---
title: 変数と束縛
description: Ceruneの束縛宣言、mut、infer、再代入、スコープ。
---

Cerune では名前を値に結び付けることを**束縛**と呼びます。宣言時に型を明示するか、初期値から推論します。`mut` を付けると、同じ型の新しい値を代入できます。

## 宣言と再代入

初期在庫5個から2個取り出し、残り3個を表示する例です。

```cerune
initial_stock: i64 = 5;
mut remaining: i64 = initial_stock;
remaining = remaining - 2;
print(remaining); // 3
```

| 記法 | 意味 |
| --- | --- |
| `name: T = value;` | `T`型の再代入できない束縛を宣言 |
| `mut name: T = value;` | `T`型の再代入できる束縛を宣言 |
| `name = value;` | 宣言済みの`mut`な束縛へ再代入 |

再代入の左側には名前だけを書きます。上の例では `initial_stock` に最初の個数を残し、`mut` を付けた `remaining` に取り出した後の個数を入れています。

## 型推論（infer）

次の4つは、どれも初期値 `40` から型を `i64` と推論する宣言です。`:` が宣言の印で、`let` と `infer` はそれぞれ省略できます。

| `let` の有無 | `infer` あり | `infer` なし |
| --- | --- | --- |
| あり | `let count: infer = 40;` | `let count: = 40;` |
| なし | `count: infer = 40;` | `count: = 40;` |

`let count: i64 = 40;` のように型を明示するときは `let` の指定だけが関係します。配列の反復でも `for (i:, value: in values)` と書くと、添字と要素の型を推論します。

[プロジェクトの表記設定](/guide/projects/#宣言の書き方をそろえる)では `Cerune.toml` の `[syntax]` で `let` と `infer` に `"required"`（付ける）、`"forbidden"`（省く）、`"optional"`（任意、既定）を指定できます。`cerune run file.ceru` で単独のファイルを実行するときは4通りとも使えます。[同じ検索プログラムで表記を変える](/examples/recipes/) · [Syntax Profile の適用範囲](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/syntax-profile.ja.md)

```cerune
mut value: infer = 1; // i64
value = 2;            // OK
// value = 0.5;       // 型エラー: f64は代入できない
```

手掛かりのない整数リテラルは通常`i64`、浮動小数点リテラルは通常`f64`として扱います。明示された型や周囲の式によって、リテラルの型が決まる場合もあります。

値をほかの数値型で使うには変換先の型を指定します。詳しくは[型](/reference/types/)と[一次資料の数値リテラルの規則](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.ja.md#数値リテラル)を参照してください。

## 配列と文字列の更新

`mut`な配列の束縛を通して、要素を更新できます。配列は値としてコピーされるため、コピー元の要素は変更されません。

文字列`string`の内容は不変です。`mut`な文字列の束縛には別の文字列を再代入できますが、文字列内の一部だけを書き換えることはできません。例は[文字列](/reference/strings/)を参照してください。

[名前付き積型](/reference/product-types/)のフィールドを更新するときは、`..base` で新しい値を作り、変数に代入します。

## ブロックスコープ

`if`やループの本文など、波括弧で囲まれたブロックは新しいスコープを作ります。

- ブロック内で宣言した束縛は、そのブロックの外から参照できません。
- 内側から外側の束縛を参照できます。外側が`mut`なら再代入できます。
- 内側のブロックでは、外側と同じ名前の別の束縛を宣言できます（シャドーイング）。
- `for`の初期化で宣言した名前は条件・更新・本文で使えますが、ループ終了後は参照できません。

## 関連するサンプル・一次資料

[宣言の書き方を変える例](/syntax/overview/)では、`let` と `infer` の有無を変えてから、`mut` が必要な理由を確かめられます。

- [conditional.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/conditional.ceru) — 外側の束縛への再代入と、条件分岐内の束縛
- [loop_control.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/loop_control.ceru) — `mut`とループ内での更新
- [owned_arguments.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/owned_arguments.ceru) — 配列のコピーと更新
- [言語リファレンス（一次資料）](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.ja.md) — 「可変な束縛と再代入」「条件分岐、繰り返し、ブロックスコープ」

このページは要約です。正確な評価順や代入・スコープの規則は一次資料を参照してください。
