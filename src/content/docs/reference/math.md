---
title: 数値計算と疑似乱数
description: 配列の合計と整数平方根を求め、数値型の上限を確かめ、同じシードからテスト用の数列を再現します。
---

`std:math` は配列の集計や数値の比較に、`std:random` は同じテストデータで計算をやり直すときに使います。どの例も1ファイルで実行できます。

## 配列の集計・大小比較・整数平方根

| `std:math` の関数 | 戻り値 |
| --- | --- |
| `sum(borrow samples)` | 要素と同じ数値型で求めた合計。初期値を 0 とし、先頭から順に加算。空の範囲では 0 |
| `isqrt(n)` | `u64` の平方根の整数部分を `u64` で返す。最大の入力 `18446744073709551615u64` では `4294967295` |
| `min(a, b)`、`max(a, b)` | 同じ数値型の2値のうち、小さい方と大きい方をそれぞれ元の型で返す |

3箱のタイルを集めて、できるだけ大きな正方形を作ります。1辺に並ぶ枚数と余りを求めます。

```cerune title="tiles.ceru"
import "std:math" as math;

boxes: [u64; 3] = [10, 11, 17];
total: = math::sum(borrow boxes);
side: = math::isqrt(total);
print(total);
print(side);
print(total - side * side);
```

```text
38
6
2
```

合計は38枚です。6枚ずつ6列に並べると36枚使い、2枚余ります。7列の正方形には49枚必要です。

合計が大きくなるときは、[配列](/reference/arrays/)の要素に十分な幅の型を選びます。たとえば `[255, 1]` を `u8` で足すと、2個目の加算で `integer-overflow` が起きて実行が止まります。`u16` で用意すれば合計は `256` です。

`min` と `max` は値が等しいときに左の引数を返します。`min(-0.0f64, 0.0f64)` の結果は `-0` です。引数に NaN があれば、左から見て最初の NaN を返します。

## 整数の読み取りと数値の範囲検査

`std:num::range` の `parse_u64(text, start, end)` と `parse_i64(text, start, end)` は、UTF-8 のバイト位置 `start` から `end` の直前までを10進整数として読み、`std:num` の `ParseU64` または `ParseI64` を返します。成功時は `Value`、空の範囲や不正な位置、書式の誤りは `InvalidFormat`、型の範囲外は `OutOfRange` です。

半径をミリメートル単位で1バイトの符号なし整数に記録する機器を想定します。`r=` と `mm` の間の数値が 0〜255 に収まれば、半径に 2π を掛けて円周をミリメートルで表示します。

```cerune title="circumference.ceru"
import "std:math::constants" as constants;
import "std:num" as num;
import "std:num::limits" as limits;
import "std:num::range" as field;

for (label: in ["r=12mm", "r=300mm", "r=?mm"]) {
    end: = byte_len(label) - 2;
    num::ParseU64::Value { value: mm } = field::parse_u64(label, 2, end) else {
        print("invalid radius");
        continue;
    };
    if mm > u64(limits::U8_MAX) {
        print("radius exceeds 255 mm");
        continue;
    }
    print(f64(mm) * constants::F64_TAU);
}
```

```text
75.398223686155035
radius exceeds 255 mm
invalid radius
```

`300` は `u64` で読めますが、機器の上限 `U8_MAX` を超えます。入力中の `?` は数字として読めず `InvalidFormat` になるため、`else` に進みます。

[文字列全体を整数として読む](/reference/strings/) · [数値型を変換する](/reference/numeric-conversions/)

## 数学定数と数値型の上限・下限

`std:math::constants` では `F32_` または `F64_` に `PI`（π）、`TAU`（2π）、`E`（自然対数の底）、`SQRT_2`（√2）を続けます。値はそれぞれ `f32` または `f64` の精度に丸められています。角度で表すと半周は `F64_PI` ラジアン、1周は `F64_TAU` ラジアンです。

| 調べたい値 | モジュールと定数の例 |
| --- | --- |
| 整数の下限、上限、ビット数 | `std:num::limits` の `U8_MIN`、`U8_MAX`、`U8_BITS` は順に `0u8`、`255u8`、`8i64`。符号付きと符号なしの 8、16、32、64 ビットに対応 |
| 浮動小数点数の範囲 | `std:num::float::limits` の `F64_MIN` は最も小さい有限値（負）、`F64_MAX` は最も大きい有限値。`F64_MIN_POSITIVE` は最小の正の正規数、`F64_MIN_SUBNORMAL` は最小の正の非正規数 |
| 1 と次に大きい浮動小数点数の差 | 同じモジュールの `F32_EPSILON` は 2⁻²³、`F64_EPSILON` は 2⁻⁵² |

[定数の使い方](/reference/constants/) · [標準モジュールの定数一覧](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.ja.md#標準モジュールの定数)

## 疑似乱数のシードと状態の更新

**疑似乱数**は、初期値（シード）から一定の計算規則で生成する数列です。同じシードから始めると、テスト用の数列を再現できます。`std:random` の `next_u31(state: u32) -> u32` に直前の戻り値を渡すと、数列が一つ進みます。

```cerune title="sequence.ceru"
import "std:random" as random;

seed: u32 = 1337;
mut state: u32 = seed;
for (mut i: i64 = 0; i < 3; i = i + 1) {
    state = random::next_u31(state);
    print(state);
}
print(random::next_u31(seed));
```

```text
64538327
1478294467
18110394
64538327
```

4行目では最初のシード `1337` をもう一度渡したので、1行目と同じ値が出ます。途中から再開するには、最後に得た `state` を保存します。たとえば2行目の `1478294467` を渡すと、3行目の `18110394` を再現できます。

`next_u31` は `state × 48271` を `u64` で計算し、`2147483647` で割った余りを返します。変化する数列には **1〜2147483646** のシードを選びます。`0`、`2147483647`、`4294967294` を渡すと余りが 0 になり、以後も 0 が続きます。

[配列の一部を集計する例](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/sample_window.ceru) · [シードと個数を引数で渡す例](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/arguments/seed.ceru)
