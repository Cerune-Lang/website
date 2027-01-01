---
title: ジェネリクスと型の制約
description: 型引数を使って同じ範囲判定を整数と浮動小数点数に適用し、測定値を持つ enum を定義します。
---

**ジェネリクス**では、`T` のような型パラメーターを使って関数や型を定義します。同じ `T` を書いた位置には、同じ型が入ります。コンパイラは、呼び出しなどで決まった型に合わせて[関数や型を具体化](/internals/components/#generics)します。

## 型引数の推論と制約

`T: Number` は `T` に8種類の整数型と `f32`、`f64` を指定できるという意味です。整数だけなら `Integer`、浮動小数点数だけなら `Float` を使います。例えば、ビット演算で下位1ビットを取り出す関数には `T: Integer` が適しています。

コンパイラは推論した型にも明示した型にも制約を適用し、呼び出しで使う型ごとに関数の本体を検査します。固定長配列では[要素の型と長さを同時に推論](/reference/functions/#型配列長を引数にする関数)できます。

次の `accepts` は、調べる値と上下限に同じ数値型を使います。音量の設定値は 0〜100、増幅率は 0.0〜1.0 の範囲で判定します。

```cerune title="limits.ceru"
type Limits<T: Number> {
    low: T,
    high: T,
}

fn accepts<T: Number>(n: T, limits: Limits<T>) -> bool {
    return limits.low <= n && n <= limits.high;
}

volume: Limits<u8> = Limits::<u8> { low: 0, high: 100 };
gain: = Limits::<f64> { low: 0.0, high: 1.0 };

print(accepts(120u8, volume));
print(accepts::<f64>(0.5, gain));
```

音量 `120` は上限を超えるので `false`、増幅率 `0.5` は範囲内なので `true` と出ます。

| 書き方 | 決まること |
| --- | --- |
| `Limits<u8>` | 下限と上限を `u8` で持つ[名前付き積型](/reference/product-types/) |
| `Limits::<u8> { … }` | 具体的な下限と上限を入れた値 |
| `accepts(120u8, volume)` | 引数から `T` を `u8` と推論 |
| `accepts::<f64>(0.5, gain)` | `T` を `f64` と指定 |

v0.14.0 開発版では、`check: = fn accepts::<u8>;` と書くと、`check` は `fn(u8, Limits<u8>) -> bool` 型になります。`invoke(check, 120u8, volume)` の結果も `false` です。コンパイラは[関数を値として取り出すとき](/reference/development/#型と長さを指定した関数値)に `T: Number` を検査するので、`fn accepts::<bool>` に替えると、その場で型の誤りが分かります。

## 名前付き積型を受け取る制約

**v0.14.0 開発版**では、`T: Record` と書くと、`T` に名前付き積型を指定できます。上の `Limits<u8>` もその一つです。型の別名を使うと、コンパイラはその名前が指す型を調べます。

| `T` に指定する型 | `T: Record` の検査 |
| --- | --- |
| `Limits<u8>` | `type Limits<T: Number> { … }` で宣言した名前付き積型なので使える |
| `type Volume = Limits<u8>;` の `Volume` | `Limits<u8>` を指すので使える |
| `u8`、`(u8, u8)`、`[u8]`、`fn(u8) -> bool`、`enum` で定義した型 | それぞれ数値、タプル、配列、関数、直和型なので制約に合わない |

`T: Record` を付けると、`borrow item: T` で値を借り、`fn(borrow T) -> i64` 型の関数に渡せます。`low` や `high` のようなフィールド名は、個々の型の宣言で決まります。[荷物の重さを求める例](/reference/development/#引数を借りる関数値)では、`Parcel` 専用の関数 `packed` が `weights` を読み、ジェネリック関数 `weigh` は `packed` を呼び出します。

## 関数で指定する操作

`Integer` などの型制約を使うと、関数に渡せる型が決まります。一方、名前順と行番号順のように、同じ型の値を用途に応じて並べ替えるときは、呼び出す側で比較関数を選べます。[開発版のキー検索](/reference/development/#キーの照合と抽出)では、コンパイラが比較関数の引数と戻り値の型を検査します。検索する配列の並び順と比較の順序は、呼び出す側でそろえます。

## 型パラメーターを持つ enum

`enum` に型パラメーターを宣言すると、選択肢が持つ値の型を指定できます。次の `Reading<T>` では `Sample` に測定値を入れ、値が届いたかどうかを `match` で調べます。

```cerune title="sensor.ceru"
enum Reading<T> {
    Sample { value: T },
    Offline,
}

reading: = Reading::<f64>::Sample { value: 21.5 };
match reading {
    Reading::<f64>::Sample { value: degrees } => { print(degrees); },
    Reading::<f64>::Offline {} => { print("offline"); },
}
```

`Reading<f64>` は温度を含む `Sample` か、センサーの停止を表す `Offline` のどちらかです。この例は `21.5` と表示します。右辺を `Reading::<f64>::Offline {}` に変えると `offline` と表示します。標準モジュールの [`Option<T>` と `Result<T, E>`](/reference/results/) も型引数を取る `enum` です。

[整数と浮動小数点数の制約を試す](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/generic_constraints.ceru) · [型引数の推論と指定](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/generic-functions.ja.md) · [型引数を取る直和型](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/sum-types.ja.md)
