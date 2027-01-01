---
title: Functional and expression-oriented programming
description: Pass functions as values, capture values in closures and trace how Cerune evaluates an if expression and counts active calls.
sidebar:
  label: Functions and expressions
---

**Functional programming** combines small computations by passing functions around as values. For example, taking a test as an argument lets one loop count elements that meet different criteria.

In **expression-oriented programming**, the value of one computation feeds the next. Cerune’s `if` expression evaluates a `bool` condition, runs only the selected branch and returns its value. Both branches must produce the same type. You can use a test result to choose the number to add to a total.

## Higher-order functions and closures

A **higher-order function** takes a function as an argument or returns one. In Cerune v0.13.0, the [function type](/en/types/functions/) `fn(i64) -> bool` describes a test that takes one integer and returns a Boolean. The recipient calls the function with `invoke`.

A **closure** is an anonymous function that saves the values you specify when you create it. Writing `[limit: i64]` captures the current value of `limit`. You can capture numbers, `bool` values and strings. Those values are read-only inside the closure and stay the same if the original variable changes later.

In the v0.14.0 development build, a closure can also [borrow arguments](/en/reference/development/#function-values-that-borrow-arguments). With `fn [limit: i64](borrow grams: [i64]) -> bool`, the closure saves `limit` when you create it. You choose the range of weights `grams` on each call. The function type is `fn(borrow [i64]) -> bool`.

## Combining a predicate with a loop

A function that tests a condition and returns a Boolean is called a predicate. Here `above` returns a predicate that remembers a weight limit. The `count` function applies it to one parcel at a time. Try the same five parcels with limits of 500 g and 550 g.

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

The function returned by `above(500)` remembers 500. The loop passes each weight to that function with `invoke(test, grams)`. The `if` expression gives 1 for `true` and 0 for `false`. The loop adds that value to `total`.

| Predicate | Test at 550 g | Values added for the five parcels | Total |
| --- | --- | --- | --- |
| `above(500)` | `550 > 500` is true | 0, 1, 1, 0, 1 | 3 |
| `above(550)` | `550 > 550` is false | 0, 0, 1, 0, 0 | 1 |

For a given limit and weight, this predicate always gives the same answer. To try the predicate on its own, add `print(invoke(above(550), 550));` at the end of the file. The result is `false`.

A function type tells you the types of the arguments and the result. A predicate that also runs `print(grams);` can have exactly the same type. Printing is a **side effect**, something the call does in addition to producing a return value. In that case, the number and order of calls affect what you see on the screen.

## Argument evaluation and call depth

Cerune [evaluates the arguments once each, from left to right](/en/how/evaluation/), before entering a function. Call depth counts the calls still in progress at a given moment. Try a limit of 1 with the original program.

```sh
cerune run style_functions.ceru --call-depth-limit 1
```

```text
cerune: call depth limit exceeded (limit 1) at 10:23
```

The call to `above(500)` returns before `count` starts. That puts `count` at depth 1. Calling the predicate with `invoke` on line 10 requires depth 2. A limit of 1 stops execution at the first parcel. Raising it to 2 gives `3` and `1`.

In the [example with the comparison inside the loop](/en/paradigms/overview/), `count_heavy` performs the comparison itself. Both versions count three parcels over 500 g. The direct comparison needs only one active call.
