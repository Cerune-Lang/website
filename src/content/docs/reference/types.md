---
title: 型
description: Ceruneの基本型、配列、ユーザー定義型と型に関する規則。
---

Ceruneは静的型付け言語です。型はソースコードの検査時に決定され、暗黙の数値型変換は行いません。

## 基本型

| 分類 | 型 | 主な操作・規則 |
| --- | --- | --- |
| 符号付き整数 | `i8`、`i16`、`i32`、`i64` | 算術、比較、ビット演算。範囲外の演算は停止 |
| 符号なし整数 | `u8`、`u16`、`u32`、`u64` | 非負整数。範囲外の演算は停止 |
| 浮動小数点 | `f32`、`f64` | 型の精度で丸める浮動小数点演算 |
| 真偽値 | `bool` | `true`、`false`、論理演算、比較 |
| 文字列 | `string` | 不変のUTF-8文字列。表示、等値比較、連結 |

`concat` で連結し、`byte_len` で UTF-8 のバイト数、`std:string` の `scalar_count` で Unicode スカラー値の数を取得します。[文字列](/reference/strings/)

:::note
`i8` が表せる整数は −128〜127 です。生成コードでは、小さい整数にも64ビットの領域を使う場合があります。メモリ使用量を調べるには、使う出力先での格納幅も確認します。
:::

## 配列とユーザー定義型

| 分類 | 表記 | 主な操作・規則 |
| --- | --- | --- |
| 固定長配列 | `[T; N]` | 長さが型の一部。要素参照・反復・値コピー |
| 動的配列 | `[T]` | 実行時の長さ。明示コピー・範囲コピー・反復 |
| [タプル](/reference/tuples/) | `(i64, string)` | 複数の値を順にまとめ、各要素に名前を付ける |
| [関数の値](/reference/functions/) | `fn(i64) -> bool` | 引数として渡し、`invoke` で呼び出す |
| 名前付き積型 | `type` | 名前付きフィールド、既定値、値全体の更新 |
| 直和型 | `enum` | 選択肢と付随する値。`match`による分岐 |

`array_len` はどちらの配列でも一番外側の要素数を `i64` で返します。コピー先の要素を書き換えても、コピー元には以前の値が残ります。

[動的配列](/reference/arrays/)は要素を追加でき、指定範囲を関数に貸して読めます。積型の一部を変更するときは `..base` で新しい値を作り、束縛全体に再代入します。`Option<T>` と `Result<T, E>` は[標準モジュール](/reference/modules/)の直和型です。

固定長・動的配列の操作は[配列](/reference/arrays/)、`type`の定義・更新は[名前付き積型](/reference/product-types/)、`enum`の値と`match`は[直和型とmatch](/reference/enums-match/)を参照してください。

## 番号の取り違えを防ぐ

倉庫番号と荷物番号はどちらも `u64` で書けます。受け渡すときに間違いを見つけたいので、それぞれフィールドを 1 個持つ[名前付き積型](/reference/product-types/)を作ります。港にある倉庫は 12 番です。次の例は公開版 v0.13.0 で試せます。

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

同じ型のまま名前を付けたいときは、[v0.14.0 開発版の型の別名](/reference/development/#型に名前を付ける)を参照してください。

## 型注釈と数値変換

`count: i64 = 40;`のように束縛へ型を書きます。`count: infer = 40;`のような`infer`は、宣言時の型推論を指定する構文であり、実行時に型が変わる型ではありません。

数値型どうしは暗黙には変換されません。`T(value)`や`convert<T>(value)`による**値を保持する変換**を明示できます。値を正確に保持できない変換は停止します。丸めや飽和を伴う変換の詳しい使い方は[数値変換](/reference/numeric-conversions/)を参照してください。

算術・比較・論理・ビット演算の一覧と評価順は[演算子](/reference/operators/)を参照してください。

通常の整数演算は桁あふれやゼロ除算で停止します。必要なビット数だけ残す場合は [`wrapping_add` などの演算](/reference/operators/)を使います。浮動小数点演算は `f32` と `f64` で精度が異なります。

関数が結果を返さない場合は、戻り値に`void`を指定できます。

## 数値リテラルの接尾辞と指数表記

ソースコードに直接書いた数を**数値リテラル**と呼びます。電圧計の読みをミリボルトで保存し、ボルトに換算して表示します。

```cerune title="voltage.ceru"
millivolts: = [1250u16, 2500];
volts_per_mv: f32 = 1.0e-3;
for (mv: in millivolts) {
    print(f32(mv) * volts_per_mv);
}
```

```text
1.25
2.5
```

- `1250u16` の末尾の `u16` を**接尾辞**と呼びます。[配列](/reference/arrays/)の型を推論するときは、先頭の要素から型を決めます。ここでは `2500` も `u16` です。
- `1.0e-3` は 1.0 × 10⁻³、つまり 0.001 を表します。宣言の `f32` に合わせ、`f32(mv)` でミリボルトの値も同じ型に[変換](/reference/numeric-conversions/)してから掛けます。

接尾辞や周囲の式から型が決まらないときは、整数に `i64`、浮動小数点数に `f64` を使います。たとえば 1 行目を `millivolts: = [1250, 2500u16];` に変えると、先頭が `i64`、次が `u16` になり、型の違いが報告されます。`millivolts: [u16; 2] = [1250, 2500];` と書けば、両方に `u16` が使われます。

[数値リテラルの規則](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.ja.md#数値リテラル)

## サンプル

[荷札を作る例](/types/compounds/)では、倉庫番号と荷物番号を取り違えると、どの値に診断が出るかを確かめられます。

以下の実行可能なコードはすべてCerune本体で管理されています。

- [hello.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/hello.ceru) — 整数の束縛と加算
- [floating_point.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/floating_point.ceru) — `f32`と`f64`
- [string_byte_length.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/string_byte_length.ceru) — 文字列のバイト数
- [array_iteration.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/array_iteration.ceru) — 固定長配列の反復
- [product-point.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/product-point.ceru) — 名前付き積型
- [sum_lookup.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/sum_lookup.ceru) — `enum`と`match`

## 一次資料

このページは仕様を要約した二次資料です。型の値域、変換条件、評価順、停止条件の定義は次を参照してください。

- [言語リファレンス](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.ja.md)
- [機能と実装状況](https://github.com/Cerune-Lang/Cerune/blob/master/docs/design/language-roadmap.ja.md)
