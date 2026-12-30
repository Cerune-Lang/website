---
title: Imperative and procedural programming
description: Count parcels over 500 g, trace the value that changes in a loop and turn the steps into a reusable procedure.
sidebar:
  label: Imperative and procedural
---

Five parcels weigh 500, 550, 700, 480 and 550 g, in that order. Mark the parcels weighing more than 500 g. You should have three marks, on the second, third and fifth parcels. Both 550 g parcels count.

You could increase a counter each time you make a mark. You could also list the marked parcels and read the length of the list. A programming paradigm is a way of thinking about how to organize the steps and data in a program.

## Trace the count with imperative programming

In imperative programming you specify which value to change, when to change it and how. Save this example as `style_count.ceru` and run it in the same directory with [Cerune v0.13.0](/en/guide/getting-started/).

```cerune title="style_count.ceru"
fn count_heavy(borrow weights: [i64]) -> i64 {
    mut count: i64 = 0;
    for (grams: i64 in borrow weights) {
        if grams > 500 {
            count = count + 1;
        }
    }
    return count;
}

weights: = [500, 550, 700, 480, 550];
print(count_heavy(borrow weights));
```

```sh
cerune run style_count.ceru
```

```text
3
```

The counter `count` starts at 0. The `mut` keyword lets you change it. Each time the [`for` loop](/en/reference/control-flow/) reads a weight, the `if` statement decides whether to run `count = count + 1`.

| Weight in grams | 500 | 550 | 700 | 480 | 550 |
| --- | --- | --- | --- | --- | --- |
| `grams > 500` | `false` | `true` | `true` | `false` | `true` |
| Count so far | 0 | 1 | 2 | 2 | 3 |

To reproduce the last row, insert `print(count);` just after the closing brace of the `if` statement, still inside the loop. After those five lines, the final `print` displays `3` once more. Change `>` to `>=` and the first parcel, weighing exactly 500 g, brings the count to four.

## Reuse the steps with procedural programming

In procedural programming you give a sequence of steps a name and pass in the values it needs. Here `count_heavy` takes the parcel weights and counts from zero each time you call it. Its body uses an imperative loop.

Change the argument to `count_heavy` on the last line to `borrow weights[2 .. 5]`. Indices start at zero. The range starts at index 2 and ends just before index 5, so the function reads 700, 480 and 550 g. Two parcels qualify. With [`borrow`](/en/reference/arrays/), the function can read the selected range of the original array during the call.

## Choose a style for the next change

| What you need | What to look at |
| --- | --- |
| Count parcels above each of two limits, 500 g and 550 g | [Functional and expression-oriented programming](/en/paradigms/functions/) lets you pass in a test. |
| Compare a parcel before and after packing | [Object-oriented programming](/en/paradigms/objects/) connects a parcel value to its operations. |
| List the IDs of matching parcels | [Data-oriented programming and declarative queries](/en/paradigms/data/) help you choose columns and specify the search. |
| Receive readings and process them in batches | [Concurrency and parallelism](/en/paradigms/concurrency/) help you identify waits and independent calculations. |
| Compare counting with keeping the matching weights | [Measure the array space](/en/paradigms/compare/) each approach needs. |

## Combine a style with types and syntax

A multi-paradigm language lets you combine several approaches in one program. In Cerune you can [pass the weight test as a function](/en/paradigms/functions/) and call it inside a loop that updates a count. To change the cutoff, pass a different function and keep the counting loop.

The [types](/en/types/overview/) in `count_heavy` specify that it reads `i64` elements and returns an `i64` count. With the default [syntax profile](/en/syntax/overview/), you can also write the declaration as `let weights: infer = [500, 550, 700, 480, 550];`. Cerune infers the same type and checks the five parcels in the same order.

If you know how many parcel labels to print in advance, you can [calculate how many sheets you need at compile time](/en/reference/constants/). To check your count on every test run, specify the expected output in the [test configuration](/en/guide/projects/#compare-input-and-output).

A domain-specific language (DSL) provides a vocabulary for a particular task. In the [SQL example](/en/paradigms/data/#specify-the-rows-and-order-in-sql), `WHERE` expresses the weight test and `ORDER BY` specifies the order of the results.

[v0.13.0 language reference](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.en.md) · [How a condition changes control flow](/en/how/flow/)
