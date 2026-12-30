---
title: Language Reference
description: Overview of Cerune types, syntax, and supported language features.
---

This reference covers Cerune v0.13.0. Find a function by task in [Standard modules](/en/reference/standard-library/) or follow an expression through the compiler in [How Programming Languages Work](/en/how/overview/).

To run a loop, a recursive function and a closure on the same input, try [Three ways to search stock](/en/examples/recipes/).

Try type aliases, `filter`, `any` and `all` on arrays, and parentheses around conditions in the [v0.14.0 development reference](/en/reference/development/).

When a code block has a filename, save it under that name. For example, save the [label printing program](/en/reference/constants/) as `labels.ceru` and run `cerune run labels.ceru` in the same directory to see the number of labels on each sheet.

Use the [Language Implementation Index](/en/internals/components/) to see where Cerune applies these rules during [name resolution](/en/internals/components/#name-resolution) and [type checking](/en/internals/components/#type-checker).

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

## Constants

[Constants and const fn](/en/reference/constants/) calculates how many sheets of labels to print and uses that value as a fixed array length.

## Functions

[Functions](/en/reference/functions/) covers parameters, return values, program entrypoints and passing a function as a value. [Generics and type constraints](/en/reference/generics/) shows how to check integers and floating-point values with the same function.

## Arrays

The [Arrays](/en/reference/arrays/) page covers fixed-length and dynamic arrays, copying, updates, iteration, and limitations.

## Tuples

[Tuples and destructuring](/en/reference/tuples/) shows how to return multiple values and name each element in a declaration or a `match` arm.

## Product Types

See [Product Types](/en/reference/product-types/) for `type`, field defaults, construction, and `..base` update expressions.

## Enums and Match

See [Enums and Match](/en/reference/enums-match/) for `enum` variants with payloads, match statements and expressions, guards, and exhaustiveness.

## Control Flow

See [Control Flow](/en/reference/control-flow/) for `if` statements and expressions, loops, `break`, `continue`, `match` and calling a function on block exit with `defer`.

## Modules

See [Modules](/en/reference/modules/) for file imports, `pub` visibility, namespaces, and dependency rules.

## Syntax and behavior

- Use an explicit conversion to change a number’s type.
- Integer overflow and out-of-bounds array access cause runtime failures.

### Comments

`//` starts a comment that runs to the end of the line. Each `*/` closes the innermost `/*`. In this example, both lines of the note are comments. The program prints `4` and then the literal text `/* text */`.

```cerune
/* Deal 12 cards.
   /* 3 players */ 4 cards each. */
print(12 / /* players */ 3);
print("/* text */"); // As written.
```

## Values and external operations

[Arrays](/en/reference/arrays/) covers owned copies and borrowed slices. [Functions](/en/reference/functions/) explains recursion and call depth. [Values and stop reasons](/en/reference/results/) shows how to examine `Option` and `Result` values, return to the caller with `?` or continue using `binding-else`.

See [standard modules](/en/reference/modules/) for input, files, subprocesses, SQLite, TCP, C functions and their launch settings.

## Primary sources

- [Language reference](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.en.md)
- [CLI reference](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/cli.en.md)
- [Feature status and roadmap](https://github.com/Cerune-Lang/Cerune/blob/master/docs/design/language-roadmap.en.md)

## Worked examples

[Option / Result / attempt](/en/reference/results/) · [I/O / TCP / SQLite](/en/reference/io/) · [C / FFI](/en/reference/ffi/)
