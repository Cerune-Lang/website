---
title: ジェネリクスと型の制約
description: 型引数を使って同じ範囲判定を整数と浮動小数点数に適用し、測定値を持つ enum を定義します。
---

ジェネリクスでは、`T` のような型パラメーターを使って関数や型を定義します。コンパイラは、実際に使う型に合わせて[関数や型を具体化](/internals/components/#generics)します。次の例では、音量の設定値 `0〜100` と増幅率 `0.0〜1.0` を同じ関数で検査します。

## 数値の範囲を調べる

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

`T: Number` は `T` に8種類の整数型と `f32`、`f64` を指定できるという意味です。整数だけなら `Integer`、浮動小数点数だけなら `Float` を使います。例えば、ビット演算で下位1ビットを取り出す関数には `T: Integer` が適しています。

コンパイラは推論した型にも明示した型にも制約を適用し、呼び出しで使う型ごとに関数の本体を検査します。固定長配列では[要素の型と長さを同時に推論](/reference/functions/#型配列長を引数にする関数)できます。

## 測定値の型を enum に渡す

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
