---
title: Choosing and combining programming paradigms
description: Start with imperative and procedural programming, then combine approaches to functions and data under Cerune’s rules for types and evaluation order.
sidebar:
  label: Combining paradigms
---

A **programming paradigm** is a way of thinking about how to express a computation. Start with the values that change, and you can describe their initial values and the steps that update them. Start with a task you repeat, and you can decide which steps to name and which inputs to pass each time.

A **multi-paradigm language** lets you combine several approaches in one program. In Cerune you can write a loop inside a function and pass in the test that the loop applies. The same rules for argument types and evaluation order apply throughout the program.

## Imperative and procedural programming

**Imperative programming** describes how and when a program changes its **state**, the values it keeps track of at a given point. In Cerune, declare a variable with `mut` to give it an initial value you can update by assignment. Use `if` to choose which statements to run and `for` to repeat them.

**Procedural programming** gives a sequence of steps a name and takes the inputs it needs as arguments. In Cerune, `fn` defines a function and `return` delivers its result. A caller can use the same procedure with different inputs by following its parameter and return types.

## Iteration and state changes

To count parcels over 500 g, the state we need is the number of matches so far. Put the steps in a function called `count_heavy`. Save the code as `style_count.ceru` and run it from that directory with [Cerune v0.13.0](/en/guide/getting-started/).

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

The initial value of `count` is 0. The `for` loop reads the weights in order, and the `if` statement decides whether to run `count = count + 1` for each weight.

| Weight in grams | 500 | 550 | 700 | 480 | 550 |
| --- | --- | --- | --- | --- | --- |
| `grams > 500` | `false` | `true` | `true` | `false` | `true` |
| Count so far | 0 | 1 | 2 | 2 | 3 |

To see the last row, put `print(count);` just after the closing brace of the `if` statement, still inside the loop. After the loop finishes, the caller prints the return value `3` once more. Changing `>` to `>=` includes the first parcel at 500 g and raises the count to 4.

## Function arguments and reuse

Each call to `count_heavy` starts with a fresh `count` of 0. Change the argument on the last line to `borrow weights[2 .. 5]`. The function [borrows a range of the array](/en/reference/arrays/) for the duration of the call. Starting at index 2 and stopping before index 5 gives 700, 480 and 550 g, so the result is 2.

This procedure uses an imperative loop. To vary the test from one call to the next, you can also pass the test itself as a function.

## Combining approaches to suit the task

| Design question | An approach in Cerune |
| --- | --- |
| How can I change the test and keep the same procedure? | [Functions and expressions](/en/paradigms/functions/) let you pass in a test and use its result to choose how much to add. |
| Which values and operations belong together? | Apply [object-oriented programming](/en/paradigms/objects/) by grouping a type with the functions that act on its values. |
| How can I retrieve the values I need from many rows? | [Data-oriented programming and queries](/en/paradigms/data/) guide how you arrange columns, select rows and order results. |
| What can proceed while I wait, and which calculations can run together? | [Concurrency and parallelism](/en/paradigms/concurrency/) let you check the progress of a request and distribute independent calculations among workers. |
| What can I calculate when the input is already known? | Given the number of labels, [calculate the number of sheets at compile time](/en/reference/constants/). |
| How much of the result should I keep? | Compare [aggregation and memory use](/en/paradigms/compare/) for a loop that returns a count and a function that returns the matching elements. |

## Rules for types and syntax

The [type system](/en/types/overview/) determines which values you can pass. Here `count_heavy` reads `i64` elements and returns an `i64` count. A [Syntax Profile](/en/syntax/overview/) determines which spellings you can use for declarations and conditions. With the default profile, writing `let weights: infer = [500, 550, 700, 480, 550];` gives the same inferred type and visits the five elements in the same order.

When you change the implementation, check the result with the same input. For example, record the expected output in the [test configuration](/en/guide/projects/#running-an-app-and-checking-expected-results) to check that moving the comparison into a function still gives 3.
