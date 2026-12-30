---
title: Check values and elapsed time
description: Set tolerances for numerical results and replay the same clock readings when testing a program.
---

With `f64`, the sum of `0.1 + 0.2` is slightly greater than `0.3`. Use `equal` for an exact calculation and `near` when you want to allow for rounding.

## Inspect the result of a check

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

The first two arguments to `near` are the observed and expected values. This check accepts an absolute difference of at most `1.0e-12`. The relative tolerance is `0.0`. The successful `Ok` retains the observed value, `0.30000000000000004`.

The last `check` returns `Err` because the condition is false. The caller prints the result and continues, so you also see `done`. See [handling a result](/en/reference/results/) to choose what happens next.

| Question | Expression |
| --- | --- |
| Is the condition true? | `test::check(condition)` |
| Does a value equal the expected value or differ from an unwanted one? | `test::equal(actual, expected)`, `test::different(actual, unexpected)` |
| Does the difference between two finite numbers fall within either tolerance? | `test::near(actual, expected, absolute, relative)` |

Relative error measures the absolute difference as a fraction of the larger magnitude. Two zeros pass the absolute check. A negative or nonfinite tolerance gives `InvalidTolerance`. A nonfinite observed or expected value gives `NonFinite`.

## Supply a sequence of clock readings

Suppose a step should take three milliseconds. Specifying what the clock returns makes it possible to test the decision on machines of different speeds.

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

The two reads return 0 and 3,400,000 nanoseconds. Integer division drops the fractional part, giving 3 milliseconds.

### A different value and a missing reading

```sh
cerune run clock.ceru --clock-samples-ns 0,2100000
cerune run clock.ceru --clock-samples-ns 0 --diagnostic-format runtime-v1
```

| Readings | What to look for |
| --- | --- |
| `0,2100000` | Prints 2 followed by `Err{error: ExpectedEqual{}}` and reaches the end |
| `0` | Stops on the second read with `clock-samples-exhausted`, before either print |

Start at zero. Each reading must be at least as large as the previous one. Replace `run` with `run-mir` or `run-vm` to compare results using the same sequence. For live measurements, see the [elapsed time example](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/time/elapsed.ceru).

[Check functions](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/test.ceru) · [Compare execution routes in a project](/en/guide/projects/) · [Find the expression that stopped](/en/cli/trace/)
