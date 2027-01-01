---
title: Functions
description: Cerune function definitions, arguments, return values, generics, and entrypoints.
---

Use `fn` to define a function in Cerune. **Parameter and return types are explicit**, and functions are called by name.

## Definitions and calls

This function accepts a unit price and quantity, then returns the total price.

```cerune
fn total_price(unit_price: i64, quantity: i64) -> i64 {
    return unit_price * quantity;
}

total: i64 = total_price(150, 3);
print(total); // 450 (150 × 3)
```

| Syntax | Meaning |
| --- | --- |
| `fn name(parameters) -> T { ... }` | Define a function returning type `T` |
| `name(arguments)` | Call a function |
| `return value;` | Return a value and exit the function |
| `-> void` | Specify a function without a return value |
| `return;` | Exit a `void` function early |

Every path through a value-returning function must return a value. In a block, write `return unit_price * quantity;`. In the v0.14.0 development compiler, a named function with one return may also use [an expression body](/en/syntax/overview/#return-a-single-expression), as in `fn total_price(unit_price: i64, quantity: i64) -> i64 => unit_price * quantity;`.

## Functions without return values

```cerune
fn show_status(status: string) -> void {
    print(status);
}

show_status("ready"); // ready
```

A `void` function may reach the end of its body or exit using `return;`. Call `void` functions as statements and value-returning functions as expressions.

## Arguments and value semantics

Argument expressions are evaluated **once each, from left to right**. Cerune does not implicitly convert arguments between numeric types.

Ordinary array and product parameters receive values. Changes inside the function leave the caller’s copy intact.

For read-only access during the call, write `borrow` both in the parameter declaration and at the call site. You can borrow [a range of array elements](/en/reference/arrays/#slices-and-read-only-borrowing) and, in the v0.14.0 development build, [a named product](/en/reference/product-types/#borrowing-a-named-product). Returning a borrowed product gives the caller an independent copy.

Parameters and local bindings are only visible inside their function. Functions cannot directly read top-level runtime bindings.

## Program entrypoints

A Cerune program may use top-level executable statements or explicitly define `fn main() -> void`.

```cerune
fn main() -> void {
    print("Cerune started"); // Cerune started
}
```

**An explicit `main` cannot coexist with top-level executable statements.** `main` takes no parameters.

## Functions with type and array-length parameters

You can declare type parameters such as `T` and fixed-array length parameters such as `const N: i64`.

```cerune
fn first<T, const N: i64>(values: [T; N]) -> T {
    return values[0];
}

print(first::<string, 2>(["first", "second"]));
```

You can also call `first(["first", "second"])`. The compiler infers `T = string` and `N = 2` from the array. If the arguments leave a type or length unknown, supply all arguments in declaration order with `::<...>`. [Compare inferred and explicit calls](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/generic_inference.ceru).

The compiler checks each instantiation used. Length arguments accept positive integer literals, integer constants and enclosing length parameters.

[Generics and type constraints](/en/reference/generics/) shows how to accept numeric types with `T: Number` and use the same type argument in a named product and a function.

## Pass a function as a value

Write `fn low` to save the function that checks for fewer than three items. Pass that function as the first argument to `invoke`, followed by the count to check. Two items give `true` and three give `false`.

```cerune title="restock.ceru"
fn low(count: i64) -> bool {
    return count < 3;
}

check: fn(i64) -> bool = fn low;
print(invoke(check, 2));
print(invoke(check, 3));
```

In the v0.14.0 development build, `invoke` also calls [generic functions with explicit type and length arguments](/en/reference/development/#generic-function-values). For example, `fn column::<u8, 4>` gives you a function that takes a `u8` index and returns its column in a four-column table.

The same development build lets you pass [a function that borrows an argument](/en/reference/development/#function-values-that-borrow-arguments). If `f` has type `fn(borrow Parcel, i64) -> i64`, then `invoke(f, borrow parcel, 100)` borrows the parcel and passes the 100 g box weight by value. Mark the same parameter with `borrow` in the function definition, the function type and the call.

To choose the threshold later, create a closure and specify what to save with a typed capture such as `[limit: i64]`. The closure reads the value it saved at creation. [Search inventory with three thresholds](/en/examples/recipes/)

In [thresholds.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/thresholds.ceru), `above(18)` returns a function that remembers 18. The counting function receives it as `keep: fn(i64) -> bool` and tests each reading with `invoke(keep, value)`.

```sh
cerune run examples/thresholds.ceru
```

Of the readings `17, 19, 23, 20, 26`, four exceed 18 and two exceed 22. Each closure saves its own threshold when created.

## Recursion and call depth

[Factorial](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/recursion/factorial.ceru) calls itself. In [mutual recursion](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/recursion/mutual.ceru) two functions call each other. `--call-depth-limit` limits active source functions to 1–128, with a default of 128.

Cerune evaluates arguments left to right and checks depth before entering the next function. Each generic call and an explicit `main` counts. Generated helpers and the implicit entry point are excluded. The physical stack available for large locals depends on the host.

## Modules and visibility

Use `pub fn` to export a function for another module, then call it through the imported namespace. See the [language reference](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.en.md) for module syntax.

## Examples and primary sources

[Pass a predicate to a counting loop](/en/paradigms/functions/) and see how changing the threshold affects the count and how deeply the calls nest.

These examples are maintained in the core Cerune repository:

- [functions.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/functions.ceru) — Arguments, return values, and `void`
- [function_arguments.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/function_arguments.ceru) — Evaluation order and value passing
- [function_values.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/function_values.ceru) — Arrays and product types as arguments and results
- [generic_functions.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/generic_functions.ceru) — Type and length parameters
- [ir_execution.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ir_execution.ceru) — Explicit `main`

This page is a summary. For precise evaluation order, type checking, and call semantics, consult the [language reference (primary source)](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.en.md) and [function design](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/functions.en.md).
