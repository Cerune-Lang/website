---
title: 変数と束縛
description: Ceruneの束縛宣言、mut、infer、再代入、スコープ。
---

名前と値の対応を**束縛**と呼びます。宣言するときに名前と初期値を結び付け、型を決めます。後で同じ名前に新しい値を代入する場合は、宣言に `mut` を付けます。

## 宣言と再代入

宣言には名前の後に `:` を書きます。再代入では、すでに宣言した名前の後に `=` を書きます。

| 書き方 | 意味 |
| --- | --- |
| `name: T = value;` | 型 `T` の値に名前を付けて、その値を保つ |
| `mut name: T = value;` | 型 `T` の値を再代入できる変数を宣言する |
| `name = value;` | `mut` を付けて宣言した変数に、同じ型の値を代入する |

例えば、最初の在庫を `initial_stock` に残し、取り出した分だけ `remaining` を減らします。

```cerune
initial_stock: i64 = 5;
mut remaining: i64 = initial_stock;
remaining = remaining - 2;
print(remaining); // 3
```

## 型推論と構文プロファイル

`let` は宣言の先頭に置く語です。`infer` は型名の位置に書き、初期値から型を決めるように指示します。型名と `infer` を両方省いたときも、同じ規則で型を推論します。

単独のファイルや既定の設定では、次の四つの宣言はすべて `count` の型を `i64` に決めます。

| `let` の有無 | `infer` あり | `infer` なし |
| --- | --- | --- |
| あり | `let count: infer = 40;` | `let count: = 40;` |
| なし | `count: infer = 40;` | `count: = 40;` |

プロジェクトでは[構文プロファイル](/syntax/projects/)で `let` と `infer` の有無を指定できます。`let count: i64 = 40;` のように型を明記した宣言には `let` の指定だけが関係します。配列の反復では `for (i:, value: in values)` のように、添字と要素の型を推論できます。

再代入できるかどうかは `mut` で決まります。次の `value` は、初期値から `i64` と推論されるので、再代入する値にも `i64` が必要です。

```cerune
mut value: infer = 1; // i64
value = 2;            // OK
// value = 0.5;       // 型エラー: f64は代入できない
```

[数値リテラルの規則](/reference/types/#数値リテラルの接尾辞と指数表記)では、型を決める手がかりがある場合と、既定の `i64` や `f64` を使う場合を説明します。

## 配列・文字列・積型の更新

| `mut` で宣言した変数 | 更新方法 |
| --- | --- |
| [配列](/reference/arrays/) | `items[i] = value;` で要素を更新する。コピーした配列を変更しても、元の配列の値は保たれる |
| [文字列](/reference/strings/) | `string` の内容は不変なので、変数に新しい文字列を代入する |
| [名前付き積型](/reference/product-types/) | `..base` で他のフィールドを引き継いだ値を作り、変数に代入する |

## ブロックスコープ

宣言した名前が使える範囲をスコープと呼びます。`if` やループの本文など、ブロックごとに新しいスコープができます。

- ブロック内で宣言した名前は、宣言した位置からブロックの終わりまで使えます。
- 内側のブロックから外側の変数を読めます。外側の変数が `mut` なら再代入もできます。
- 内側でも同じ名前を宣言すると、そこから内側のブロックの終わりまでは新しい宣言を参照します。これをシャドーイングと呼びます。
- `for` の初期化で宣言した名前は、そのループの条件、更新、本文で使えます。

## 関連する作例と仕様

[宣言の表記と型推論](/syntax/overview/)では、`let` と `infer` の有無を変えたループを実行し、`mut` の役割を確認できます。

- [conditional.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/conditional.ceru) — 外側の束縛への再代入と、条件分岐内の束縛
- [loop_control.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/loop_control.ceru) — `mut`とループ内での更新
- [owned_arguments.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/owned_arguments.ceru) — 配列のコピーと更新
- [言語リファレンス（一次資料）](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.ja.md) — 「可変な束縛と再代入」「条件分岐、繰り返し、ブロックスコープ」
