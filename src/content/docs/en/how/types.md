---
title: Type systems
description: Learn how types determine which operations apply to a value and how a compiler uses annotations and inference to catch mistakes before execution.
---

## How it works

A **type** describes a class of values, such as integers or Booleans, and the operations available on them. A **type system** gives rules for assigning types to expressions. For instance, multiplying two integers might yield an integer, while comparing their sizes yields a Boolean.

**Static type checking** examines expressions before execution. A **type annotation** supplies a type explicitly. **Type inference** derives a type from an expression and its context. A language can let you omit types and still check the program before it runs.

**Dynamic type checking** examines the types of actual values when the program performs an operation. For example, [a Python object’s type determines which operations it supports](https://docs.python.org/3/reference/datamodel.html#objects-values-and-types). [Cornell’s notes on types](https://www.cs.cornell.edu/courses/cs4120/2023sp/notes/types/) discuss when checks happen and what they can guarantee.

## Type checking and inference in Cerune

The value of `units * 3` depends on how many items you order. If `units` is an integer, you can check whether the language permits integer multiplication before you know the quantity. Run `price.ceru` with Cerune v0.13.0.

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

Before executing the expression, Cerune checks that the operands of each `+` and `*` have the same numeric type. The function signature uses `i64`, a signed 64-bit integer.

| Expression | Where the type comes from |
| --- | --- |
| `units` | The annotation `units: i64` gives the parameter its type. |
| `units * 3` | The return type `-> i64` sets the expected type of the whole expression. The literal `3` gets type `i64`, as does the product. |
| `2 + units * 3` | The literal `2` also gets type `i64`. The sum matches the declared return type. |
| `price(4)` | The literal `4` takes its type from the parameter. The call returns an `i64`. |

These checks establish the return type, `i64`. Running the function with `4` gives the value `14`.

## Literal suffixes and type errors

Replace `3` on line 2 with `3u8` and run the program. A `u8` is an unsigned 8-bit integer. With four leading spaces, the position `2:16` points to the start of `units`. The multiplication starting there has an `i64` on the left and a `u8` on the right.

Change `3u8` to `3i64`. Both operands now have the same numeric type, and the program prints `14` again.

See how Cerune v0.13.0 [handles an explicit integer suffix](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/semantic.rs#L1566-L1575), [compares operand types](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/semantic.rs#L1866-L1889) and [determines the result type](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/semantic.rs#L1918-L1930).

In [`ids.ceru` on v0.13.0](/en/reference/types/#named-types-and-type-identity), single-field records help the compiler catch a mix-up between warehouse and parcel IDs. In [`weights.ceru` on the v0.14.0 development build](/en/reference/development/#type-aliases-and-type-arguments), `Mass` is an alias for `i64`. Append `print(over_limit(550i64));` to see that a function expecting `Mass` accepts an `i64` directly. The last line of output is `true`.

In [the parcel weight exercise](/en/types/overview/), compare a type mismatch caught before execution with an out-of-range conversion that stops a running program.

Restore the original expression. Next, follow [evaluation order and short-circuiting](/en/how/evaluation/) to see how `2 + units * 3` produces `14`.
