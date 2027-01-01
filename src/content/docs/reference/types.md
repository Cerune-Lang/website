---
title: 型
description: Cerune の基本型、配列、積型、直和型、関数型の表記と、型推論や数値変換の規則をまとめます。
---

型は、値の取り得る範囲と使える演算を定めます。Cerune は実行前に式の型を決めます。型を指定する方法と、周囲の式から型が決まる過程は[型推論と型検査](/types/overview/)で説明します。

## 基本型

| 分類 | 型 | 主な操作・規則 |
| --- | --- | --- |
| 符号付き整数 | `i8`、`i16`、`i32`、`i64` | 算術、比較、ビット演算。通常の算術演算で結果が範囲を外れると停止 |
| 符号なし整数 | `u8`、`u16`、`u32`、`u64` | 0 以上の整数。通常の算術演算で結果が範囲を外れると停止 |
| 浮動小数点 | `f32`、`f64` | 型の精度で丸める浮動小数点演算 |
| 真偽値 | `bool` | `true`、`false`、論理演算、比較 |
| 文字列 | `string` | 不変の UTF-8 文字列。表示、等値比較、連結 |

`concat` で連結し、`byte_len` で UTF-8 のバイト数、`std:string` の `scalar_count` で Unicode スカラー値の数を取得します。[文字列](/reference/strings/)

:::note
`i8` が表せる整数は −128〜127 です。生成コードでは、小さい整数にも 64 ビットの領域を使う場合があります。メモリ使用量を調べるには、使う出力先での格納幅も確認します。
:::

## 配列・複合型・関数型

| 分類 | 表記 | 型から分かること |
| --- | --- | --- |
| [固定長配列](/reference/arrays/) | `[T; N]` | 要素の型 `T` と正の長さ `N`。長さが違えば型も異なる |
| 動的配列 | `[T]` | 要素の型は `T`。長さは実行時に決まり、空の配列も表せる |
| [タプル](/reference/tuples/) | `(i64, string)` | 要素の個数、順序、各要素の型。1 要素なら `(i64,)` と書く |
| [名前付き積型](/reference/product-types/) | `type Point { x: i64, y: i64 }` | 宣言したすべてのフィールドを持つ。`..base` で一部を引き継いだ値を作れる |
| [直和型](/reference/enums-match/) | `enum State { Waiting, Ready }` | 選択肢の一つを表す。選択肢ごとに値を持たせ、`match` で取り出せる |
| [関数型](/types/functions/) | `fn(i64) -> bool` | 引数と戻り値の型。名前付き関数やクロージャを渡し、`invoke` で呼び出せる |

どちらの配列でも `array_len` は一番外側の要素数を `i64` で返します。配列をコピーすると、片方の要素を更新しても、もう片方には元の値が残ります。

`borrow` を付けた引数では、呼び出し中だけ[配列の全体や一部](/types/ownership/)を借りて読めます。v0.14.0 開発版では[名前付き積型も借りられます](/reference/product-types/#名前付き積型の借用)。

[ジェネリクス](/reference/generics/)を使えば、積型・直和型・関数に型を渡せます。例えば標準の直和型 [`Option<T>` や `Result<T, E>`](/reference/results/) では、値や失敗の内容に合わせて型を選びます。関数では配列長も指定できます。`-> void` は値を返さない関数の宣言に使います。

## 名前付きの型と型の同一性

名前付き積型は宣言ごとに異なる型です。フィールドの名前と型がすべて同じでも、関数には引数として指定した型の値が必要です。既存の型を別の名前でも使えるようにするには、[開発版の型別名](/reference/development/#型別名と型引数)を使います。

例えば、倉庫番号と荷物番号を持つ二つの型を定義します。どちらの番号も `u64` で、値は `12` です。`at_harbor` は倉庫番号だけを受け取ります。

```cerune title="ids.ceru"
type WarehouseId { value: u64 }
type ParcelId { value: u64 }

fn at_harbor(id: WarehouseId) -> bool {
    return id.value == 12u64;
}

warehouse: = WarehouseId { value: 12u64 };
parcel: = ParcelId { value: 12u64 };
print(at_harbor(warehouse));
```

```sh
cerune run ids.ceru
```

```text
true
```

最後の行を `print(at_harbor(parcel));` に書き換えます。番号が同じ 12 でも、関数が受け取る型は `WarehouseId` なので、コンパイラは `parcel` を指して `expects WarehouseId, found ParcelId` と報告します。

## 型注釈と数値変換

`count: i64 = 40;` は `i64` を明記した宣言です。`count: infer = 40;` と `count: = 40;` は、どちらも初期値から型を推論します。[構文プロファイル](/syntax/overview/)で表記を選んでも、決まる型は同じです。

型が決まった数値を別の型で使うときは、`T(value)` や `convert<T>(value)` と変換先を書きます。どちらも元の値を正確に表せるときに成功し、表せないときは変換式で停止します。丸めや飽和を指定できる[数値変換](/reference/numeric-conversions/)もあります。

通常の整数演算は桁あふれやゼロ除算で停止します。計算結果の下位ビットを残すときは [`wrapping_add` などの演算](/reference/operators/)を選べます。

## 数値リテラルの接尾辞と指数表記

ソースに直接書いた数を数値リテラルと呼びます。`1250u16` の末尾にある `u16` のように、数の後に型名を書くとその型になります。接尾辞も周囲からの型指定もない場合は、整数に `i64`、浮動小数点数に `f64` を使います。

配列の型を初期値から推論する場合、先頭の要素から要素型が決まります。次の例では電圧をミリボルトで記録し、ボルトに換算して表示します。

```cerune title="voltage.ceru"
millivolts: = [1250u16, 2500];
volts_per_mv: f32 = 1.0e-3;
for (mv: in millivolts) {
    print(f32(mv) * volts_per_mv);
}
```

```sh
cerune run voltage.ceru
```

```text
1.25
2.5
```

- 先頭が `1250u16` なので、`2500` も `u16` になります。
- `1.0e-3` は 1.0 × 10⁻³、つまり 0.001 です。宣言の `f32` に合わせ、`f32(mv)` で測定値も同じ型に変換してから掛けます。

1 行目を `millivolts: = [1250, 2500u16];` に変えると、先頭が `i64`、次が `u16` になり、型の違いが報告されます。`millivolts: [u16; 2] = [1250, 2500];` と書けば、両方に `u16` が使われます。

[数値リテラルの規則](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.ja.md#数値リテラル)

## 型ごとの作例

[積型と直和型の使い分け](/types/compounds/)では、複数の情報をまとめる方法と、場合に応じて取り出す方法を比較できます。次は公開版 v0.13.0 で実行できる作例です。

- [hello.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/hello.ceru) — 整数の束縛と加算
- [floating_point.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/floating_point.ceru) — `f32`と`f64`
- [string_byte_length.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/string_byte_length.ceru) — 文字列のバイト数
- [array_iteration.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/array_iteration.ceru) — 固定長配列の反復
- [product-point.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/product-point.ceru) — 名前付き積型
- [sum_lookup.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/sum_lookup.ceru) — `enum`と`match`

## 一次資料

型ごとの値域、数値変換の条件、評価順序、停止理由は言語仕様で確認できます。

- [言語リファレンス](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.ja.md)
- [機能と実装状況](https://github.com/Cerune-Lang/Cerune/blob/master/docs/design/language-roadmap.ja.md)
