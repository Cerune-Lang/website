---
title: Testing values and elapsed time
description: How std:test reports results, how numerical tolerances work and how to reproduce elapsed time checks with a sequence of clock readings.
---

The [`std:test` module](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/standard/test.ceru) checks conditions and values against expectations. Each check returns a [`Result`](/en/reference/results/). On success, `Ok` holds the observed value. On failure, `Err` holds the reason. The caller decides whether to print a result and continue with the next check or end the procedure.

## Checks and tolerances

| Function | Success condition |
| --- | --- |
| `test::check(condition)` | The condition is `true`. |
| `test::equal(actual, expected)` | The observed value equals the expected value. |
| `test::different(actual, unexpected)` | The observed value differs from the specified value. |
| `test::near(actual, expected, absolute, relative)` | The difference between two finite floating-point numbers falls within the absolute or relative tolerance. |

`near` succeeds if the absolute difference is at most `absolute`. Two zeros pass this check. Otherwise it uses the larger magnitude as the scale and checks whether the relative error is at most `relative`.

Usually the relative error is the absolute difference divided by the scale. When exactly one value is negative, subtraction can overflow. In that case `near` divides each magnitude by the scale first and adds the two ratios.

Tolerances must be finite and nonnegative. An invalid tolerance produces `InvalidTolerance`. An infinite value or NaN in either of the first two arguments produces `NonFinite`. If the difference exceeds both tolerances, the result is `OutsideTolerance`.

### Example checks

This example checks an integer product, a floating-point sum and a comparison. Save it as `check.ceru` and run it with Cerune v0.13.0.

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

With `f64`, rounding makes `0.1 + 0.2` slightly greater than `0.3`. The difference is within `1.0e-12`, so `Ok` holds the computed value, `0.30000000000000004`. The last `check` returns `Err` because the condition is false. The caller prints the result and continues, so you also see `done`.

## Elapsed time and clock readings

The `monotonic_ns()` function in `std:time` reads a monotonic clock in nanoseconds. Each reading is at least as large as the preceding one. The difference between two readings gives the elapsed time.

With `--clock-samples-ns`, each read consumes the next value in the sequence you supply. Start at zero and give each subsequent integer a value at least as large as the preceding one. You can then test the same elapsed time on machines of different speeds.

### Example timing check

Save the code as `clock.ceru`. It tests whether converting the elapsed time to whole milliseconds gives 3.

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

The two readings are 0 and 3,400,000 nanoseconds. The difference is 3.4 milliseconds. Integer division drops the fractional part, giving 3.

### Unexpected values and missing readings

```sh
cerune run clock.ceru --clock-samples-ns 0,2100000
cerune run clock.ceru --clock-samples-ns 0 --diagnostic-format runtime-v1
```

| Readings | Result |
| --- | --- |
| `0,2100000` | Prints 2 followed by `Err{error: ExpectedEqual{}}` and reaches the end. |
| `0` | Stops on the second read with `clock-samples-exhausted`, before either print. |

Replace `run` with `run-mir` or `run-vm` to compare results using the same sequence. Omit `--clock-samples-ns` to measure [actual elapsed time](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/time/elapsed.ceru).
