---
title: Variables and Bindings
description: Cerune bindings, mut, infer, reassignment, and scopes.
---

A **binding** associates a name with a value. A declaration introduces the name, supplies an initial value and fixes the type. Add `mut` to the declaration to allow later assignments of the same type.

## Declarations and reassignment

A declaration puts `:` after the name. Reassignment puts `=` after an existing name.

| Syntax | Meaning |
| --- | --- |
| `name: T = value;` | Bind the name to a value of type `T` and keep that value |
| `mut name: T = value;` | Declare a variable that accepts later assignments of type `T` |
| `name = value;` | Assign another value of the same type to an existing `mut` variable |

For example, keep the starting quantity in `initial_stock` and subtract the items taken from `remaining`.

```cerune
initial_stock: i64 = 5;
mut remaining: i64 = initial_stock;
remaining = remaining - 2;
print(remaining); // 3
```

## Type inference and syntax profiles

`let` marks the beginning of a declaration. Writing `infer` in place of a type name asks the compiler to infer the type from the initial value. Omitting both the type name and `infer` invokes the same inference rules.

In a standalone file or with the default project settings, all four declarations give `count` the type `i64`.

| Prefix | With `infer` | Without `infer` |
| --- | --- | --- |
| With `let` | `let count: infer = 40;` | `let count: = 40;` |
| Without `let` | `count: infer = 40;` | `count: = 40;` |

A project can set a [syntax profile](/en/syntax/projects/) for `let` and `infer`. Only the `let` setting applies to a declaration with an explicit type, such as `let count: i64 = 40;`. An array loop can infer the types of the index and element in `for (i:, value: in values)`.

`mut` determines whether you can reassign a variable. Here the compiler infers `i64` from the initial value, so each subsequent assignment to `value` also requires an `i64`.

```cerune
mut value: infer = 1; // i64
value = 2;            // OK
// value = 0.5;       // type error: cannot assign f64
```

[Numeric literal rules](/en/reference/types/#numeric-literal-suffixes-and-scientific-notation) explain when context supplies a type and when integers and floating-point literals default to `i64` and `f64`.

## Updating arrays, strings and product types

| Variable declared with `mut` | How to update it |
| --- | --- |
| [Array](/en/reference/arrays/) | Use `items[i] = value;` to update an element. Updating a copy leaves the original array intact. |
| [String](/en/reference/strings/) | A `string` value is immutable. Assign a new string to the variable. |
| [Named product type](/en/reference/product-types/) | Use `..base` to carry over the other fields and assign the new value to the variable. |

## Block scope

The scope of a name is the part of the program where it can be used. Blocks such as the body of an `if` statement or a loop introduce a new scope.

- A name declared in a block is available from its declaration to the end of that block.
- An inner block can read outer variables and reassign those declared with `mut`.
- Declaring the same name in an inner block makes subsequent references use the new declaration until the block ends. This is called shadowing.
- A name declared in a `for` initializer is available in the condition, update and body of the loop.

## Related examples and specification

[Declaration syntax and type inference](/en/syntax/overview/) shows how to run a loop with different spellings of `let` and `infer` and check the role of `mut`.

- [conditional.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/conditional.ceru) — Reassignment of outer bindings and bindings inside branches
- [loop_control.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/loop_control.ceru) — `mut` bindings updated in loops
- [owned_arguments.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/owned_arguments.ceru) — Value copies and array updates
- [Language reference (primary source)](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.en.md) — “Mutable bindings and reassignment” and “Conditionals, loops, and block scope”
