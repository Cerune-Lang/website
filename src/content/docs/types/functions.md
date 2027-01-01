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

`fn test` の `test` には、型の決まった引数を値で受け取る Cerune の関数を指定します。入口の `main` は対象外です。`borrow` 引数を取る関数や外部関数を使う場合は、値渡しの引数を持つ関数を用意し、その中から目的の関数を呼びます。

公開版 v0.13.0 ではジェネリック関数もこの方法で使えます。v0.14.0 開発版では、[型と長さを指定した関数値](/reference/development/#型と長さを指定した関数値)を直接渡せます。

## 型パラメーターと型引数

宣言に書く `T` を**型パラメーター**、呼び出しで `T` に当てはめる型を**型引数**と呼びます。例えば `fn(T) -> bool` の `T` が `string` なら、関数は文字列を一つ受け取ります。同じ定義を複数の型に適用できる性質を**パラメトリック多相性**と呼びます。

- 一つの呼び出しでは、同じ `T` が現れるすべての位置で型をそろえます。コンパイラは、渡したデータの型や関数の引数と戻り値の型から `T` を推論します。
- 型を明示するときは `::<...>` に型引数を宣言順で指定します。コンパイラは[使われる型ごとに関数を具体化](/internals/components/#generics)して本体を検査します。
- [型の制約](/reference/generics/)を付けると、推論と明示指定のどちらにも適用されます。`T: Integer` は整数型、`T: Float` は浮動小数点型、`T: Number` はその両方を受け付けます。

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
