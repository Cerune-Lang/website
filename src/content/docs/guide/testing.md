---
title: 値と経過時間の検査
description: std:test が返す結果、数値の許容誤差、時計の読みを指定して経過時間の判定を再現する方法を説明します。
---

[`std:test`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/test.ceru) は、条件や値が期待どおりかを調べる標準モジュールです。検査の結果を [`Result`](/reference/results/) で返します。成功なら `Ok` に調べた値が、失敗なら `Err` に理由が入ります。結果を表示して次の検査に進むか、そこで処理を終えるかは、呼び出し元が決めます。

## 検査の種類と許容誤差

| 関数 | 成功する条件 |
| --- | --- |
| `test::check(condition)` | 条件が `true` |
| `test::equal(actual, expected)` | 実際の値が期待値と等しい |
| `test::different(actual, unexpected)` | 実際の値が指定した値と異なる |
| `test::near(actual, expected, absolute, relative)` | 二つの有限な浮動小数点数の差が、絶対誤差か相対誤差の許容値に収まる |

`near` は差の絶対値が `absolute` 以下なら成功します。両方がゼロの場合もここで成功します。差が許容値を超えたら、二つの値の絶対値のうち大きい方を基準にして、相対誤差が `relative` 以下かを調べます。

通常は差の絶対値を基準値で割ります。一方だけが負のときは、引き算で値が大きくなりすぎるのを避けるため、それぞれの絶対値を先に基準値で割ってから足します。

許容値には 0 以上の有限な値を指定します。許容値が不適切なら `InvalidTolerance`、実際の値や期待値が無限大や NaN なら `NonFinite`、差が両方の許容値を超えたら `OutsideTolerance` が返ります。

### 値の検査例

公開版 v0.13.0 で、整数の積、浮動小数点数の和、比較の結果を検査します。次のコードを `check.ceru` に保存します。

```cerune title="check.ceru"
import "std:test" as test;

print(test::equal::<i64>(6 * 7, 42));
print(test::near::<f64>(0.1 + 0.2, 0.3, 1.0e-12, 0.0));
print(test::check(5 < 2));
print("done");
```

```sh
cerune run check.ceru
```

```text
Ok{value: 42}
Ok{value: 0.30000000000000004}
Err{error: Condition{}}
done
```

`f64` の `0.1 + 0.2` は丸めの影響で `0.3` よりわずかに大きくなります。差は `1.0e-12` 以下なので、`Ok` に計算結果の `0.30000000000000004` が入ります。最後の `check` は条件が偽なので `Err` を返します。呼び出し元はそれを表示して次に進むので、`done` も出ます。

## 経過時間と時計の読み

`std:time` の `monotonic_ns()` は、時間が進むにつれて同じか大きい値を返す時計をナノ秒単位で読みます。2 回の読みの差が経過時間です。

テストで `--clock-samples-ns` を指定すると、時計を読むたびに指定した値を先頭から一つずつ受け取れます。0 から始め、直前の値以上の整数を順に指定します。これで実行する機器の速さにかかわらず、同じ経過時間で判定を試せます。

### 経過時間の検査例

`clock.ceru` に次のコードを保存し、整数のミリ秒に換算した結果が 3 になるかを調べます。

```cerune title="clock.ceru"
import "std:time" as time;
import "std:time::units" as units;
import "std:test" as test;

start: = time::monotonic_ns();
end: = time::monotonic_ns();
ms: = (end - start) / u64(units::NANOSECONDS_PER_MILLISECOND);
print(ms);
print(test::equal(ms, 3u64));
```

```sh
cerune run clock.ceru --clock-samples-ns 0,3400000
```

```text
3
Ok{value: 3}
```

2 回の読みは 0 と 3,400,000 ナノ秒です。差は 3.4 ミリ秒なので、整数の割り算で小数点以下を切り捨てた結果は 3 です。

### 期待値との不一致と時刻の不足

```sh
cerune run clock.ceru --clock-samples-ns 0,2100000
cerune run clock.ceru --clock-samples-ns 0 --diagnostic-format runtime-v1
```

| 指定した時刻 | 結果 |
| --- | --- |
| `0,2100000` | 2 に続いて `Err{error: ExpectedEqual{}}` と表示し、最後まで実行する |
| `0` | 2 回目の読み取りで `clock-samples-exhausted` を報告し、`print` に進む前に停止する |

`run` を `run-mir` や `run-vm` に替えて、同じ時刻の列で結果を比べられます。`--clock-samples-ns` を省くと、[実際の経過時間](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/time/elapsed.ceru)を測れます。
