---
title: Language Reference
description: Overview of Cerune types, syntax, and supported language features.
---

This page summarizes the main language features. For precise type semantics, evaluation order, and runtime failure conditions, consult the [language reference (primary source)](https://github.com/Cerune-Lang/Cerune/blob/v0.12.0/docs/reference/language.en.md).

## Types

The [Types](/en/reference/types/) page summarizes integer and floating-point types, booleans, strings, arrays, user-defined types, and their basic rules.

## Operators

See [Operators](/en/reference/operators/) for arithmetic, comparisons, logical and bitwise operations, evaluation order, precedence, and runtime failures.

## Numeric Conversions

See [Numeric Conversions](/en/reference/numeric-conversions/) for exact value-preserving conversion, rounding, saturation, and failure conditions.

## Strings

See [Strings](/en/reference/strings/) for UTF-8, concatenation, byte lengths, escapes, equality, and immutability.

## Bindings and reassignment

The [Variables and Bindings](/en/reference/variables/) page covers declarations, reassignment with `mut`, type inference with `infer`, and block scope.

## Functions

The [Functions](/en/reference/functions/) page covers definitions, parameters, return values, generics, and program entrypoints.

## Arrays

The [Arrays](/en/reference/arrays/) page covers fixed-length and dynamic arrays, copying, updates, iteration, and limitations.

## Product Types

See [Product Types](/en/reference/product-types/) for `type`, field defaults, construction, and `..base` update expressions.

## Enums and Match

See [Enums and Match](/en/reference/enums-match/) for `enum` variants with payloads, match statements and expressions, guards, and exhaustiveness.

## Control Flow

See [Control Flow](/en/reference/control-flow/) for conditional statements, loops, `break` and `continue`, and branching on `enum` variants.

## Modules

See [Modules](/en/reference/modules/) for file imports, `pub` visibility, namespaces, and dependency rules.

## Syntax and behavior

- Use an explicit conversion to change a number’s type.
- Integer overflow and out-of-bounds array access cause runtime failures.

### Comments

`//` starts a comment that runs to the end of the line. Each `*/` closes the innermost `/*`. In this example, both lines of the note are comments. The program prints `4` and then the literal text `/* text */`.

```cerune
/* Deal 12 cards.
   /* Three players */ Four cards each. */
print(12 / /* players */ 3);
print("/* text */"); // Keep the markers.
```

## Values and external operations

[Arrays](/en/reference/arrays/) covers owned copies and borrowed slices. [Functions](/en/reference/functions/) explains recursion and call depth. [Option and Result](/en/reference/enums-match/) represent missing values and operation outcomes.

See [standard modules](/en/reference/modules/) for input, files, subprocesses, SQLite, TCP, C functions and their launch settings.

## Primary sources

- [Language reference](https://github.com/Cerune-Lang/Cerune/blob/v0.12.0/docs/reference/language.en.md)
- [CLI reference](https://github.com/Cerune-Lang/Cerune/blob/v0.12.0/docs/reference/cli.en.md)
- [Feature status and roadmap](https://github.com/Cerune-Lang/Cerune/blob/master/docs/design/language-roadmap.en.md)

## Worked examples

[Option / Result / attempt](/en/reference/results/) · [I/O / TCP / SQLite](/en/reference/io/) · [C / FFI](/en/reference/ffi/)
