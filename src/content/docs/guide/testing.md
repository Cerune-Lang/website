---
title: 値と経過時間の検査
description: 数値の許容誤差を決め、同じ時刻を再生して判定を確かめます。
---

たとえば `0.1 + 0.2` は、`f64` で計算すると `0.3` よりわずかに大きくなります。整数の計算には `equal`、丸めの影響を考慮する計算には `near` が使えます。

## 検査の結果を受け取る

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

`near` の最初の2引数は実測値と期待値です。この例では差の絶対値が `1.0e-12` 以下なら合格です。相対誤差の許容値は `0.0` にしました。成功した `Ok` に残るのは実際の計算結果 `0.30000000000000004` です。

最後の `check` は条件が偽なので `Err` を返します。呼出し元が値を表示して次へ進むので、最後に `done` も出ます。[結果を受け取って処理を選ぶ方法](/reference/results/)も参照してください。

| 調べたいこと | 書き方 |
| --- | --- |
| 条件が成り立つか | `test::check(condition)` |
| 期待した値と等しいか、または異なるか | `test::equal(actual, expected)`、`test::different(actual, unexpected)` |
| 有限な数の差が絶対誤差か相対誤差の許容値に収まるか | `test::near(actual, expected, absolute, relative)` |

相対誤差は差の大きさを、2つの値の絶対値のうち大きい方で割った割合です。両方がゼロなら絶対誤差で合格します。負の許容値や有限でない許容値は `InvalidTolerance`、実測値や期待値が有限でない場合は `NonFinite` になります。

## 時刻の並びを指定する

3ミリ秒の処理を想定します。テストでは時計が返す値を指定すると、PC の速さに関わらず同じ判定を確認できます。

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

2回の読取りで 0 と 3,400,000 ナノ秒を受け取ります。整数でミリ秒に換算すると、小数点以下を切り捨てて 3 です。

### 値が違う場合と、時計を読めない場合

```sh
cerune run clock.ceru --clock-samples-ns 0,2100000
cerune run clock.ceru --clock-samples-ns 0 --diagnostic-format runtime-v1
```

| 時計が返す値 | 観察できる結果 |
| --- | --- |
| `0,2100000` | 2 に続いて `Err{error: ExpectedEqual{}}` と表示し、最後まで実行する |
| `0` | 2 回目の読取りで `clock-samples-exhausted` を報告し、`print` に進む前に停止する |

時刻は 0 から始め、同じ値かそれより大きい値を順に指定します。`run` を `run-mir` や `run-vm` に替えて、同じ列で結果を比べられます。実際の経過時間は [時計の例](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/time/elapsed.ceru) で確認できます。

[検査関数の実装](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/test.ceru) · [プロジェクトで実行経路を比べる](/guide/projects/) · [停止した式を追う](/cli/trace/)
