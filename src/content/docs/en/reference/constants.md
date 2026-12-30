---
title: Constants and const fn
description: Compute constants at compile time and use them in fixed array lengths and unit conversions.
---

A `const` has a value known at compile time. Write its name, type and initializer at file scope. To name a value received while the program runs, use a [variable declaration](/en/reference/variables/).

## Constant functions and fixed array lengths

A `const fn` can compute a constant initializer and can also take arguments at run time. A constant of any integer type can supply the length of a fixed array if its value is between 1 and `i64::MAX`, inclusive.

A `const fn` can use arithmetic, branches, loops and calls to other functions declared with `const fn`. Put file operations and `print` in the runtime part of your program. The compiler checks even unused constants and points to the failing expression if a calculation divides by zero.

A sheet holds four labels. Nine labels fill two sheets and leave one label for a third sheet.

```cerune title="labels.ceru"
const PER_SHEET: i64 = 4;

const fn sheets(labels: i64) -> i64 {
    full: = labels / PER_SHEET;
    return if labels % PER_SHEET == 0 { full } else { full + 1 };
}

const SHEETS: i64 = sheets(9);
per_sheet: [i64; SHEETS] = [4, 4, 1];
print(per_sheet);
print(sheets(8));
```

The compiler evaluates `sheets(9)` and sets `SHEETS` to `3`. That makes `[i64; SHEETS]` a [fixed array](/en/reference/arrays/) of three elements. The first line of output is `[4, 4, 1]`. You can also call the same function at runtime. For eight labels the next line reads `2`.

## Standard module constants and unit conversions

To use a constant exported by a module, follow the import alias with `::` and the constant name. Here the compiler multiplies the values to get a duration in seconds.

```cerune title="timer.ceru"
import "std:time::units" as units;

const BREAK_SECONDS: i64 = 5 * units::SECONDS_PER_MINUTE;
print(BREAK_SECONDS);
```

`SECONDS_PER_MINUTE` is 60, so the program prints `300` seconds for a five-minute break. Use `pub const` or `pub const fn` to export a constant or a function from your own module.

## Checking compile-time values at run time

Run the [packet size example](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/packet_sizes.ceru) from the [v0.13.0 source directory](/en/guide/getting-started/#repository-examples).

```sh
cerune run examples/packet_sizes.ceru
cerune emit-ir examples/packet_sizes.ceru
```

Adding a two-byte header to payloads of 0 through 3 bytes and rounding up to a multiple of four produces `[4, 4, 4, 8]`. The program computes each size again at runtime and prints `true` when all four match the constant `TABLE`. Search the `emit-ir` output for `TABLE` to see the computed values.

[Types and limits for constant evaluation](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/constants.en.md) · [Standard module constants](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.en.md#standard-module-constants)
