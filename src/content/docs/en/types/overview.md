---
title: Type inference and checking with parcel weights
description: Read a scale and test whether a parcel weighs over 500 g. Find out when Cerune catches a type mismatch and when a numeric conversion can fail.
---

Parcels over 500 g need an extra check. A parcel weighing 550 g qualifies. What about one weighing exactly 500 g?

The type of a value determines which operations accept it and which functions you can pass it to. Cerune checks types before running the program. This is called static typing.

Suppose the scale reports whole grams from 0 to 65,535. The unsigned integer type `u16` covers that range. The warehouse already has a function called `is_heavy`. It takes a weight as a signed integer (`i64`) and returns a Boolean (`bool`).

## Pass a reading to the function

[Install Cerune v0.13.0](/en/guide/getting-started/). Save the code as `types_overview.ceru` and run it from the same directory.

```cerune title="types_overview.ceru"
fn is_heavy(grams: i64) -> bool {
    return grams > 500;
}

reading: = 550u16;
heavy: = is_heavy(i64(reading));
print(heavy);
print(is_heavy(500));
```

```sh
cerune run types_overview.ceru
```

```text
true
false
```

The `>` operator means “greater than”, so 550 g gives `true` and exactly 500 g gives `false`.

## Follow the types through the expressions

Cerune uses type inference to work out types from expressions and surrounding declarations. [Type checking](/en/internals/components/#type-checker) verifies that operations and functions accept those types. Both happen before the program runs.

| Expression | How Cerune determines the type |
| --- | --- |
| `550u16` | The `u16` suffix lets Cerune infer `u16` for `reading`. |
| `i64(reading)` | This [explicit conversion](/en/reference/numeric-conversions/) produces an `i64`. Every `u16` fits in an `i64`. |
| `is_heavy(i64(reading))` | The argument matches `grams: i64`. The return type `-> bool` gives `heavy` its type. |

Change line 6 to `heavy: = is_heavy(reading);` and run `cerune check types_overview.ceru`. The position `6:19` points to the start of the argument `reading`. Cerune reports `expects i64, found u16` because `reading` already has type `u16`. Restore `i64(reading)` to supply the required type and keep the same value.

Now change the last line to `print(u8(reading));`. The program passes `cerune check`. When you run it, it prints `true` and then stops at `u8(reading)` with `integer-conversion-out-of-range`. The conversion between integer types is valid, yet `u8` can only hold values up to 255. Use `u16` or `i64` to keep 550.

## Match the units

The value of `i64(reading)` is still 550. If a scale reports milligrams, store the reading in an `i64` and compare it with 500,000 mg, the equivalent of 500 g. Next, use [compound types on a parcel ticket](/en/types/compounds/) to see how the compiler can catch a mix-up between units.

[Follow type inference in a price calculation](/en/how/types/) · [Primitive types](/en/reference/types/) · [Choose how to write declarations](/en/syntax/overview/)
