---
title: Sum types and match
description: Enum variants and fields, result types of match expressions, match statements, guards and exhaustiveness.
---

A **sum type** (`enum`) represents **one of several alternatives**, called variants. Each variant can carry its own fields. A `match` selects an arm according to the variant and gives that arm access to its fields.

## Declaring and constructing variants

An `enum` declares at least one variant. Construct a value with `Enum::Variant { field: value }`. **The braces `{}` are required even for a variant without fields.**

In the `Lookup` type below, only the `Found` variant carries a title.

```cerune
enum Lookup {
    Found { title: string },
    Missing,
}

found: Lookup = Lookup::Found { title: "Getting Started" };
missing: Lookup = Lookup::Missing {};
```

- Give each field an explicit name and type. Variant fields have no defaults, so supply every field when constructing the variant.
- Fields can hold numbers, strings, arrays, named product types and other sum types.
- Each `enum` declaration defines a distinct type, even if two declarations list identical variants and fields.
- Sum types can appear in bindings, function parameters and results, array elements, named product fields and `const` declarations.

## Match expressions and result types

A **`match` expression** produces the value of the selected arm. Write each arm as `pattern => expression`. All arms must have the same result type. An expected type from the surrounding context, such as a declared return type, applies to every arm. Otherwise, the first arm establishes the type. Numeric conversions must be explicit.

Here `describe` returns a `string`. For `Found`, the result depends on the title. For `Missing`, the function returns a message.

```cerune
enum Lookup {
    Found { title: string },
    Missing,
}

fn lookup(key: string) -> Lookup {
    if key == "intro" {
        return Lookup::Found { title: "Getting Started" };
    }
    return Lookup::Missing {};
}

fn describe(result: Lookup) -> string {
    return match result {
        Lookup::Found { title: title } if byte_len(title) > 0 => concat("Found: ", title),
        Lookup::Found { title: _ } => "Untitled",
        Lookup::Missing {} => "Not found",
    };
}

print(describe(lookup("intro")));
print(describe(lookup("other")));
```

Looking up `intro` and then `other` produces these two lines.

```text
Found: Getting Started
Not found
```

## Match statements and field bindings

In a **`match` statement**, write each arm as `pattern => { statements... }`. The selected arm executes its statements. The same patterns work in `match` expressions.

A pattern must account for every field of the variant. The pattern `title: title` copies the `title` field into a new immutable local with the same name. Write `title: _` to discard the field. A binding is in scope for the guard and body of its arm.

Use `Lookup` and `lookup` from the preceding example.

```cerune
match lookup("intro") {
    Lookup::Found { title: title } => { print(title); },
    Lookup::Missing {} => { print("Not found"); },
}
```

Since `lookup("intro")` returns `Found`, the program prints `Getting Started`.

## Guards and exhaustive matching

A `match` evaluates and copies its subject once, then checks arms in source order. An `if condition` after a pattern is a **guard**. The condition is evaluated only if the variant matches. It must have type `bool`. If the result is `false`, matching continues with the next arm.

A match is **exhaustive** when it covers every possible variant. Cerune requires one unguarded arm per variant. Place any guarded arms for that variant first. The compiler reports any later arm for the same variant as unreachable.

In the `describe` example, the first arm handles `Found` with a nonempty title. A later unguarded arm handles other `Found` values.

Only the selected arm runs. If that arm reassigns the original `mut` variable, the values bound by the pattern retain their earlier contents.

## Control flow in functions and loops

A `return` inside a match arm returns from the function. If every arm guarantees a return, the compiler treats the match statement as a return path. The `break` and `continue` statements target the enclosing loop.

When matching a constructor directly, enclose it in parentheses, as in `match (Lookup::Missing {}) { ... }`. The parentheses show where the constructor ends and the match body begins.

Use `pub enum` to export a sum type from a module and `alias::Enum::Variant` to access its variants through an import. See [Modules](/en/reference/modules/).

## Outcome variants and runtime failures

To choose how to handle a failure with `match`, represent the reason as a variant. If division by zero or integer overflow stops the calculation, there is no result to match. Check the operands first, or use `attempt` on a supported expression to obtain the reason as a value.

[sum_divide.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/sum_divide.ceru) checks the operands before dividing. It returns `ZeroDivisor` for a zero divisor and `Overflow` if the quotient would fall outside the type’s range.

## Accessing fields and updating values

- Name the variant in each arm and use a pattern to access its fields. Write `field: (key, _)` to bind the [first element of a tuple](/en/reference/tuples/) to `key`.
- To change a field, construct the variant again and supply all fields. The `..base` update syntax is specific to named product types.
- Field types must give each value a finite size. Recursive types that would nest indefinitely fail type checking.

Whole-enum `==`, `!=`, and `print` are supported. See [aggregate value rules](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/aggregate-values.en.md) for the exact comparison and display behavior.

## Option and Result variants

`Option<T>` from `std:option` represents a value with `Some` and its absence with `None`. `Result<T, E>` from `std:result` represents a successful value with `Ok` and a reason for failure with `Err`.

The example reads the first element and returns a reason for an empty array. It prints `42` and `empty`.

```sh
cerune run examples/modules/option_result.ceru
```

[option_result.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/option_result.ceru) · [Define a generic enum](/en/reference/generics/) · [Return early on failure](/en/reference/results/)

## Examples and primary sources

- [sum_lookup.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/sum_lookup.ceru) — Present/missing lookup results
- [match_values.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/match_values.ceru) — Match expressions, guards, return values, and `const`
- [match_guards.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/match_guards.ceru) — Guard order, copies, and loop control
- [sum_values.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/sum_values.ceru) — Value copies across arrays, products, and sums
- [Language reference (primary source)](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.en.md)
- [Sum type design](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/sum-types.en.md)

This page summarizes implemented features. Consult the primary sources for precise evaluation order, type checking, and runtime failure behavior.
