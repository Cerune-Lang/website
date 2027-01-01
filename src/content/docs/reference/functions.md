---
title: 関数
description: Ceruneの関数定義、引数、戻り値、ジェネリクス、実行開始点。
---

Ceruneでは`fn`で関数を定義します。**引数と戻り値の型を明示**し、関数名で呼び出します。

## 関数の定義と呼び出し

単価と数量を引数に受け取り、合計金額を戻り値として返す例です。

```cerune
fn total_price(unit_price: i64, quantity: i64) -> i64 {
    return unit_price * quantity;
}

total: i64 = total_price(150, 3);
print(total); // 450（150 × 3）
```

| 構文 | 内容 |
| --- | --- |
| `fn name(parameters) -> T { ... }` | 戻り値の型が`T`の関数を定義 |
| `name(arguments)` | 関数を呼び出す |
| `return value;` | 値を返して関数を終了 |
| `-> void` | 値を返さない関数の戻り値型 |
| `return;` | `void`関数を途中で終了 |

値を返す関数は、どの経路を通っても値を返す必要があります。ブロックでは `return unit_price * quantity;` と書きます。v0.14.0 開発版では、名前付き関数の本体が `return` 一文なら、`fn total_price(unit_price: i64, quantity: i64) -> i64 => unit_price * quantity;` のように[式で書く](/syntax/overview/#関数の戻り値を式で書く)こともできます。

## 戻り値がない関数

```cerune
fn show_status(status: string) -> void {
    print(status);
}

show_status("ready"); // ready
```

`void`関数は末尾まで実行するか、`return;`で終了できます。`void`関数は呼び出し文として使い、値を返す関数の呼び出しは式として使います。

## 引数と値の受け渡し

引数の式は**左から順に、一度ずつ**評価されます。型が異なる引数を暗黙に変換しません。

通常の引数では配列や積型を値で渡すため、関数内で変更しても呼び出し元の値は保たれます。

呼び出し中だけ元の値を読む場合は、引数の宣言と呼び出しの両方に `borrow` を付けます。[配列の範囲](/reference/arrays/#スライスと読み取り専用の借用)に加え、v0.14.0 開発版では[名前付き積型](/reference/product-types/#名前付き積型の借用)も借りられます。借りた積型を戻り値にすると、呼び出し元は独立したコピーを受け取ります。

引数と関数内の束縛は、その関数内でのみ参照できます。関数からトップレベルの実行時の束縛を直接読むことはできません。

## プログラムの実行開始点

Ceruneは、トップレベルの実行文を使う形式と、`fn main() -> void`を明示する形式に対応します。

```cerune
fn main() -> void {
    print("Cerune started"); // Cerune started
}
```

**トップレベルの実行文と明示的な`main`は併用できません。** `main`は引数を受け取りません。

## 型・配列長を引数にする関数

型パラメーター`T`と、固定長配列の長さパラメーター`const N: i64`を指定できます。

```cerune
fn first<T, const N: i64>(values: [T; N]) -> T {
    return values[0];
}

print(first::<string, 2>(["先頭", "次"]));
```

上の例は `first(["先頭", "次"])` とも書けます。配列から `T = string` と `N = 2` が分かるためです。引数から型や長さが決まらないときは `::<...>` にすべて宣言順で指定します。[推論する場合と明示する場合の比較](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/generic_inference.ceru)

コンパイラは使われる型と長さの組合せごとに関数の本体を検査します。長さには正の整数リテラル、整数定数名、外側の長さパラメーターを使えます。

[ジェネリクスと型の制約](/reference/generics/)では、`T: Number` で数値型を指定し、名前付き積型と関数に同じ型引数を渡します。

## 関数を値として渡す

`fn low` と書くと、在庫が3個未満か調べる関数を値として保存できます。`invoke` の最初の引数にその関数を渡し、次に調べる個数を指定します。2個なら `true`、3個なら `false` です。

```cerune title="restock.ceru"
fn low(count: i64) -> bool {
    return count < 3;
}

check: fn(i64) -> bool = fn low;
print(invoke(check, 2));
print(invoke(check, 3));
```

v0.14.0 開発版では、[型と長さを指定した関数値](/reference/development/#型と長さを指定した関数値)も `invoke` で呼び出せます。例えば `fn column::<u8, 4>` は、4 列の表で `u8` の添字から列番号を求める関数です。

同じ開発版で、[引数を借りる関数](/reference/development/#引数を借りる関数値)も渡せます。`f` の型が `fn(borrow Parcel, i64) -> i64` なら、`invoke(f, borrow parcel, 100)` は荷物を借り、箱の重さ 100 g を値で渡します。`borrow` を付ける位置は、関数の定義、関数型、呼び出しの 3 か所でそろえます。

判定に使う基準をあとから選びたい場合は、クロージャを作るときに `[limit: i64]` のように保存する値と型を指定します。クロージャの中では、作成時の値を読み取れます。[在庫検索で基準を3通りに変える](/examples/recipes/)

[thresholds.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/thresholds.ceru) の `above(18)` は 18 を覚えた関数を返します。件数を数える側は `keep: fn(i64) -> bool` で受け取り、`invoke(keep, value)` で測定値を一つずつ調べます。

```sh
cerune run examples/thresholds.ceru
```

測定値 `17, 19, 23, 20, 26` のうち、18 を超える値は4件、22 を超える値は2件です。それぞれのクロージャは作成時の基準値を保持しています。

## 再帰と呼出し深さ

[階乗](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/recursion/factorial.ceru)は自分自身を、[相互再帰](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/recursion/mutual.ceru)では2つの関数が互いを呼びます。`--call-depth-limit` は同時に実行中のソース関数の上限です。既定は128、指定範囲は1〜128です。

引数を左から評価し、次の関数に入る直前に検査します。明示した `main` とジェネリック関数の各呼出しも数えます。コンパイラが生成した補助関数と暗黙の入口は対象外です。大きな局所値で使う物理スタックの量は実行環境に依存します。

## モジュールと公開範囲

他のモジュールから関数を利用する場合は、`pub fn`で公開し、importした名前空間を通して呼び出します。詳しい構文は[言語リファレンス](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.ja.md)にあります。

## サンプルと一次資料

[判定関数を渡す例](/paradigms/functions/)では、基準の重さを変えて同じループを使い、呼び出しが何段重なるかを調べます。

以下のコード例はCerune本体で管理されています。

- [functions.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/functions.ceru) — 引数、戻り値、`void`
- [function_arguments.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/function_arguments.ceru) — 引数の評価順と値渡し
- [function_values.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/function_values.ceru) — 配列・積型の引数と戻り値
- [generic_functions.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/generic_functions.ceru) — 型・長さパラメーター
- [ir_execution.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ir_execution.ceru) — 明示的な`main`

このページは仕様の要約です。評価順、型検査、関数の呼び出し規則については[言語リファレンス（一次資料）](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.ja.md)と[関数の設計](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/functions.ja.md)を参照してください。
