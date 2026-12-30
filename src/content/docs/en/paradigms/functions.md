---
title: Functional and expression-oriented programming
description: Count parcels above two limits, follow the value captured by a closure and find where one function calls another.
sidebar:
  label: Functions and expressions
---

Three parcels weigh more than 500 g. Raise the limit to 550 g and only the 700 g parcel qualifies. Both counts use the same [loop over the weights](/en/paradigms/overview/). Let's pass the test as an argument.

## Make a function that remembers the limit

In functional programming you can pass functions as values and combine small computations. In this Cerune v0.13.0 example, `above` returns a test function and `count` uses it to count parcels. A function that returns a function or takes one as an argument is called a higher-order function.

```cerune title="style_functions.ceru"
fn above(limit: i64) -> fn(i64) -> bool {
    return fn [limit: i64](grams: i64) -> bool {
        return grams > limit;
    };
}

fn count(borrow weights: [i64], test: fn(i64) -> bool) -> i64 {
    mut total: i64 = 0;
    for (grams: i64 in borrow weights) {
        add: i64 = if invoke(test, grams) { 1 } else { 0 };
        total = total + add;
    }
    return total;
}

weights: = [500, 550, 700, 480, 550];
print(count(borrow weights, above(500)));
print(count(borrow weights, above(550)));
```

```sh
cerune run style_functions.ceru
```

```text
3
1
```

When you call `above(500)`, the capture list `[limit: i64]` saves 500 with the new function. A function that remembers values from the point where you created it is called a closure. The type [`fn(i64) -> bool`](/en/types/functions/) describes a function that takes one integer and returns a Boolean.

## Choose a value with an if expression

In expression-oriented code, the result of a conditional can feed the next calculation. Here `invoke(test, grams)` calls the test function. The [`if` expression](/en/reference/control-flow/) supplies the value of the chosen branch to `add`.

| Test | For a 550 g parcel | Values added for all five parcels | Total |
| --- | --- | --- | --- |
| `above(500)` | `550 > 500` is true | 0, 1, 1, 0, 1 | 3 |
| `above(550)` | `550 > 550` is false | 0, 0, 1, 0, 0 | 1 |

Given the same weight and limit, this test always returns the same value. The loop in `count` updates the total. To try the test on its own, append `print(invoke(above(550), 550));`. It prints `false`.

## Count active calls

Return to the original code and limit the [call depth](/en/reference/functions/) to one.

```sh
cerune run style_functions.ceru --call-depth-limit 1
```

```text
cerune: call depth limit exceeded (limit 1) at 10:23
```

The first call to `above(500)` has already returned a function by the time `count` starts. On line 10, `invoke` calls the test while `count` is still running. This requires a second level, so execution stops at the first parcel. Change the limit to `2` and both passes over the five parcels finish, printing `3` and `1`.

The [example with the comparison inside the loop](/en/paradigms/overview/) prints `3` even with a limit of one. The comparison finishes inside `count_heavy`. See [argument evaluation order](/en/how/evaluation/) and [execution traces](/en/how/observation/) to follow which function returns first.
