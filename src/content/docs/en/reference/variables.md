---
title: Variables and Bindings
description: Cerune bindings, mut, infer, reassignment, and scopes.
---

Cerune **binds a name to a value**. Each binding has a type determined when it is declared. Reassignment is not allowed by default. Add `mut` to allow reassignment with another value of the same type.

## Declarations and reassignment

This example starts with five items in stock, removes two, and prints the remaining three.

```cerune
initial_stock: i64 = 5;
mut remaining: i64 = initial_stock;
remaining = remaining - 2;
print(remaining); // 3
```

| Syntax | Meaning |
| --- | --- |
| `name: T = value;` | Declare a binding of type `T` that cannot be reassigned |
| `mut name: T = value;` | Declare a binding of type `T` that permits reassignment |
| `name = value;` | Reassign an existing `mut` binding |

Write only the name on the left when reassigning. Here `initial_stock` keeps the original quantity and the `mut` binding `remaining` holds the new count.

## Type inference (infer)

Each of these four declarations infers `i64` from the initial value `40`. The colon marks a declaration. You can omit `let` and `infer` independently.

| Prefix | With `infer` | Without `infer` |
| --- | --- | --- |
| With `let` | `let count: infer = 40;` | `let count: = 40;` |
| Without `let` | `count: infer = 40;` | `count: = 40;` |

With an explicit type such as `let count: i64 = 40;`, only the `let` setting applies. In an array loop, `for (i:, value: in values)` infers both the index and element types.

Use the [project settings](/en/guide/projects/#format-declarations-for-a-project) under `[syntax]` in `Cerune.toml` to set each word to `"required"`, `"forbidden"` or `"optional"` (the default). Running a standalone file with `cerune run file.ceru` accepts all four forms. [Compare two spellings of a search program](/en/examples/recipes/) · [Where a Syntax Profile applies](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/syntax-profile.en.md)

```cerune
mut value: infer = 1; // i64
value = 2;            // OK
// value = 0.5;       // type error: cannot assign f64
```

An integer literal with no contextual type defaults to `i64`, while a floating-point literal defaults to `f64`. Explicit type annotations or surrounding expressions can determine a literal's type instead.

To use a value with another numeric type, specify the destination type. See [Types](/en/reference/types/) and the [primary source's numeric literal rules](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.en.md#numeric-literals).

## Updating arrays and strings

A `mut` array binding permits element updates. Arrays have value-copy semantics, so an element update to one copy does not affect another.

The contents of a `string` value are immutable. A `mut` string binding can be reassigned to a different string but cannot be used to change part of the string in place. See [Strings](/en/reference/strings/) for examples.

To update a field in a [named product type](/en/reference/product-types/), create a new value with `..base` and assign it to the variable.

## Block scope

Braced blocks, including the bodies of `if` statements and loops, create new scopes.

- A binding declared in a block is not available outside it.
- Inner blocks can read outer bindings and reassign them if declared with `mut`.
- Inner blocks may declare a distinct binding with the same name as an outer binding (shadowing).
- Bindings declared by a `for` initializer are available in its condition, update, and body, but not after the loop.

## Examples and primary sources

[Try four ways to write a declaration](/en/syntax/overview/) with and without `let` and `infer`. See why the loop still needs `mut`.

- [conditional.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/conditional.ceru) — Reassignment of outer bindings and bindings inside branches
- [loop_control.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/loop_control.ceru) — `mut` bindings updated in loops
- [owned_arguments.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/owned_arguments.ceru) — Value copies and array updates
- [Language reference (primary source)](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.en.md) — “Mutable bindings and reassignment” and “Conditionals, loops, and block scope”

This page is a summary. Consult the primary specification for exact evaluation-order, assignment, and scoping rules.
