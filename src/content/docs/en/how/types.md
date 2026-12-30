---
title: Type systems
description: Trace a multiplication and an addition to see how a language determines expression types and which operands an operator accepts.
---

## How languages choose types for expressions

[Semantic analysis](/en/how/meaning/) identified `units` as the parameter for the item count. To calculate `units * 3`, you need the item count. If you know that `units` is an integer, you can check whether integer multiplication is allowed before you know the count.

A **type** describes a kind of value, such as an integer or a Boolean. A **type system** gives rules for which operations accept which types and what type each operation returns. For example, a language can specify that multiplying two integers yields an integer and comparing their sizes yields a Boolean.

With **static typing**, the compiler checks expression types before execution. With **dynamic typing**, operations depend on the types of the values available at runtime. For example, [Python uses an object’s type to determine which operations it supports](https://docs.python.org/3/reference/datamodel.html#objects-values-and-types). [Cornell’s notes on type systems](https://www.cs.cornell.edu/courses/cs4120/2023sp/notes/types/) discuss both approaches.

## Trace expression types in Cerune

Run `price.ceru` with Cerune v0.13.0.

```cerune title="price.ceru"
fn price(units: i64) -> i64 {
    return 2 + units * 3;
}

print(price(4));
```

```sh
cerune run price.ceru
```

```text
14
```

Cerune’s static type checker requires both operands of `+` and `*` to have the same numeric type. Here we use `i64`, a signed 64-bit integer.

| Expression | How its type is determined |
| --- | --- |
| `units` | The parameter declaration `units: i64` gives it type `i64` |
| `units * 3` | The return declaration `-> i64` supplies the expected type for the whole expression. The unsuffixed `3` takes type `i64`, so the product is an `i64` |
| `2 + units * 3` | The `2` also takes type `i64`. The sum is an `i64`, which matches the declared return type |
| `price(4)` | The parameter gives `4` its expected type, `i64`. The function’s return type gives the call its type, also `i64` |

The result has type `i64`. Run the program with an item count of `4` and it prints the result’s value, `14`.

## Give one operand an explicit type

1. Replace `3` on line 2 with `3u8` and run the program. A `u8` is an unsigned 8-bit integer. Keep the four leading spaces. The position `2:16` points to `units`, the start of the multiplication. The compiler reports that `*` cannot be applied to `i64` and `u8`.
2. Change `3u8` to `3i64` and run again. Both operands now have the same numeric type, and the program prints `14` again.

In Cerune v0.13.0, see how the compiler [gives an explicit integer suffix priority](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/semantic.rs#L1566-L1575), [checks that both operands have the same type](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/semantic.rs#L1866-L1889) and [determines the result type of arithmetic](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/semantic.rs#L1918-L1930).

In [`ids.ceru` on v0.13.0](/en/reference/types/#catch-a-mix-up-between-ids), single-field records let the compiler catch a mix-up between warehouse and parcel IDs at a function call. In [`weights.ceru` on the v0.14.0 development build](/en/reference/development/#name-existing-types), `Mass` is an alias for `i64`. Append `print(over_limit(550i64));` to see that a function expecting `Mass` accepts an `i64` directly. The last line of output is `true`.

Restore the original program. Next, follow [expression evaluation](/en/how/evaluation/) to see how `2 + units * 3` produces `14`.
