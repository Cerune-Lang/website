---
title: Type inference and checking
description: How Cerune classifies types, infers them from declarations and expressions, checks function arguments and handles numeric conversions.
---

A **type** specifies which values an expression can have and which operations accept them. The **type system** defines how expressions get their types and where you can use them. Cerune uses static typing. It checks expressions before running the program, so it can catch mistakes in function calls and operations early.

## Categories of types

| Category | Notation | What the type tells you |
| --- | --- | --- |
| [Primitive types](/en/reference/types/) | `u16`, `f64`, `bool`, `string` | The range of an integer, the precision of a floating-point number or the operations available on Booleans and strings |
| [Compound types](/en/types/compounds/) | `(i64, string)`, `type`, `enum` | Whether a value holds several parts together or one of several alternatives |
| [Function types](/en/types/functions/) | `fn(T) -> bool` | The types of a function's inputs and result. A type parameter such as `T` can require several arguments to agree on one type. |
| [Arrays](/en/types/ownership/) | `[i64; 5]`, `[i64]` | The element type and whether the length is part of the type. A function parameter marked `borrow` accepts a range for reading. |

## Type annotations and inference

A **type annotation** specifies a type in a declaration. With **type inference**, the compiler determines the type from the initial value or the context of an expression. Even when `mut` allows reassignment, each new value must have the type established at declaration.

- In `n: u16 = 500;`, the annotation tells the compiler to read the integer literal `500` as a `u16`.
- In `n: = 500u16;`, the suffix `u16` determines the type of `n`. The default [syntax profile](/en/syntax/overview/) also accepts `n: infer = 500u16;`.
- When neither a suffix nor the context supplies a type, an integer literal defaults to `i64`, as in `n: = 500;`. A floating-point literal defaults to `f64`.

## Type checking and numeric conversions

For a function call, the compiler checks each argument against the declared parameter type. To use a number that already has a different type, [specify the target type](/en/reference/numeric-conversions/) in a conversion such as `i64(x)`.

An integer conversion checks that the value fits the destination type. In the example below the check happens at run time. In a [constant initializer](/en/reference/constants/) it happens at compile time. Every `u16` fits in an `i64`. Only values from 0 to 255 fit in a `u8`.

## Argument checking and integer conversions

A scale reports whole grams from 0 to 65,535, so a `u16` holds any reading. The function `is_heavy` takes an `i64` and returns a `bool` indicating whether a parcel weighs more than 500 g. Save the code as `types_overview.ceru` and run it with Cerune v0.13.0.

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

The type of `reading` is `u16`. The conversion `i64(reading)` yields an `i64` and the function's return type gives `heavy` its type, `bool`. The `>` operator means “greater than”, so 550 g gives `true` and exactly 500 g gives `false`.

### Type errors and runtime failures

Try each change on the original code. Run `cerune check types_overview.ceru` and, if the check passes, run the program again.

| Change | Result |
| --- | --- |
| Replace line 6 with `heavy: = is_heavy(reading);` | The compiler points to `reading` at `6:19` and reports `expects i64, found u16`. The function requires an `i64` argument. |
| Replace the last line with `print(u8(reading));` | The check passes. The program prints `true` and then stops at `u8(reading)` with `integer-conversion-out-of-range` because 550 exceeds the maximum of 255. |

After conversion to `i64`, the reading is still in grams. If the scale reports milligrams, store the reading in an `i64` and compare it with 500,000 mg, the equivalent of 500 g.
