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
| How can one shipping procedure handle different record formats? | In the v0.14.0 development build, [pass two functions that borrow the record](/en/paradigms/objects/#operations-for-each-record-type) to calculate the box count and total weight. |
| How can I retrieve the values I need from many rows? | [Data-oriented programming and queries](/en/paradigms/data/) guide how you arrange columns, select rows and order results. |
| What can proceed while I wait, and which calculations can run together? | [Concurrency and parallelism](/en/paradigms/concurrency/) let you check the progress of a request and distribute independent calculations among workers. |
| What can I calculate when the input is already known? | Given the number of labels, [calculate the number of sheets at compile time](/en/reference/constants/). |
| How much of the result should I keep? | Compare [aggregation and memory use](/en/paradigms/compare/) for a loop that returns a count and a function that returns the matching elements. |

## Five ways to total stock movements

Count the movements and add the changes for each warehouse. A receipt adds stock and a shipment removes it. In the [shared input](https://github.com/Cerune-Lang/Cerune/blob/5fcfcd158f0c0a5e4921acf11ed5ddc01137b5a2/examples/inventory/stock.ceru), warehouse 10 received four items, shipped three and then received eight.

| Movement number | 1 | 2 | 3 | 4 | 5 | 6 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Warehouse | 10 | 4 | 12 | 10 | 12 | 10 |
| Change | +4 | +1 | +2 | −3 | −2 | +8 |

Use the **v0.14.0 development source** that includes the [inventory project](https://github.com/Cerune-Lang/Cerune/tree/5fcfcd158f0c0a5e4921acf11ed5ddc01137b5a2/examples/inventory). From the directory containing `Cargo.toml`, try `fold` first. It passes the count and running total from one row to the next.

```sh
cargo run --locked --bin cerune -- run-vm examples/inventory/fold.ceru --array-heap-limit 0
```

```text
(10, true, Some{value: (3, 9)})
(4, true, Some{value: (1, 1)})
(11, false, None{})
(12, true, Some{value: (2, 0)})
```

Each line shows the warehouse number, whether it appears in the records and the result. Warehouse 11 has no records, so it gets `None`. The two movements for warehouse 12 cancel out, so `Some` holds `(2, 0)`.

| Example | How it gets a total of 9 for warehouse 10 |
| --- | --- |
| [Loop](https://github.com/Cerune-Lang/Cerune/blob/5fcfcd158f0c0a5e4921acf11ed5ddc01137b5a2/examples/inventory/loop.ceru) | Call `stock::record(total, row.change)` on rows 1, 4 and 6 to bring the total to 4, 1 and 9. |
| [Value-first calls](https://github.com/Cerune-Lang/Cerune/blob/5fcfcd158f0c0a5e4921acf11ed5ddc01137b5a2/examples/inventory/receiver.ceru) | Use `total.stock::record(row.change)` to pass `total` as the first argument to the same function. |
| [Pass a function to `fold`](https://github.com/Cerune-Lang/Cerune/blob/5fcfcd158f0c0a5e4921acf11ed5ddc01137b5a2/examples/inventory/fold.ceru) | Call `step` six times. It captures warehouse number 10 and adds each matching change. |
| [One array per column](https://github.com/Cerune-Lang/Cerune/blob/5fcfcd158f0c0a5e4921acf11ed5ddc01137b5a2/examples/inventory/columns.ceru) | Scan the warehouse column and read only indices 0, 3 and 5 from the changes. |
| [Select rows with `filter`](https://github.com/Cerune-Lang/Cerune/blob/5fcfcd158f0c0a5e4921acf11ed5ddc01137b5a2/examples/inventory/filter.ceru) | Test all six rows before adding the three matching changes in order. |

Run the five programs on four executors to check that each prints the same four lines.

```sh
cargo run --locked --bin cerune -- project test --manifest examples/inventory/Cerune.toml --tests examples/inventory/Cerune.test.toml --allow-read examples/inventory
```

`fold` borrows a fixed array, so it can compute the total with a dynamic array limit of zero bytes. Use `filter` if you want to display the selected rows later. For warehouse 10, the three working rows and three return rows take 16 bytes each, or 96 bytes together. The [traces and measurements for all five examples](https://github.com/Cerune-Lang/Cerune/blob/5fcfcd158f0c0a5e4921acf11ed5ddc01137b5a2/docs/design/inventory-paradigms.en.md) show that across the four queries `filter` stores six rows and copies six rows on return.

## Compilation and execution time

The four warehouse queries give the same answers whether you build from source each time or reuse a compiled program. Which costs matter depends on how you plan to run them.

The `measure` and `summary` modes use these labels in their CSV files.

| Question | Measurements |
| --- | --- |
| How does preparation vary across the five programs? | `build` reports loading, type checking and generation of intermediate representations. |
| How long does the compiled program take to run? | `run` includes the executor’s checks and the time to produce the output string. |
| How long does it take to build the program and run all four queries once? | `total` adds the build steps for the selected route to its execution time. The VM uses bytecode generated directly from HIR. |

When you pass the output of `measure` to `summary`, the `total` rows include the time to prepare and run each program in the same trial.

In the development checkout, run this command to verify the SSA transformation records and the output for programs written with braces and with indentation.

```sh
cargo run --locked --release --example inventory_stages -- check
```

In the output of `check`, the `copies` column counts the copy instructions the optimizer removes. For `loop`, it removes 183 of 527 instructions. Do fewer instructions make this program faster?

The SSA executor replays copy elimination to verify the transformed program. For repeated runs of the same SSA, the Rust API lets you validate it once with `ssa_executor::prepare`. The benchmark’s `validation` mode times three operations independently. It measures validation alone, a run that includes validation and a new run of an already validated program.

```sh
cargo run --locked --release --example inventory_stages -- validation | cargo run --locked --release --example inventory_stages -- summary
```

The three columns use the `validate`, `run` and `prepared` rows in the `phase` column, in that order. We ran the pipeline three times, took the middle of the three `median_ns` values for each cell and divided by one million to convert nanoseconds to milliseconds.

| Sample timings for `loop` | Validation only | Validate and run | Run after validation |
| --- | ---: | ---: | ---: |
| Original SSA | 0.629 ms | 1.010 ms | 0.393 ms |
| After copy elimination | 0.892 ms | 1.240 ms | 0.314 ms |

In this example, removing copies made repeated execution faster and checking the transformation took longer. The CLI validates on every `run-mir --ssa` invocation. See the [inventory benchmark](https://github.com/Cerune-Lang/Cerune/blob/5fcfcd158f0c0a5e4921acf11ed5ddc01137b5a2/experiments/timing/inventory_stages/README.en.md#validation-and-repeated-execution-measurements) for the test environment and how the results were summarized.

## Rules for types and syntax

The [type system](/en/types/overview/) determines which values you can pass. Here `count_heavy` reads `i64` elements and returns an `i64` count. A [Syntax Profile](/en/syntax/overview/) determines which spellings you can use for declarations and conditions. With the default profile, writing `let weights: infer = [500, 550, 700, 480, 550];` gives the same inferred type and visits the five elements in the same order.

When you change the implementation, check the result with the same input. For example, record the expected output in the [test configuration](/en/guide/projects/#running-an-app-and-checking-expected-results) to check that moving the comparison into a function still gives 3.
