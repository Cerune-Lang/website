---
title: Language Reference
description: Find the Cerune rules for types, values, expressions, control flow, declarations, modules and external operations.
---

This reference covers syntax and execution in the v0.13.0 release. The compiler resolves names and expression types before execution. When array indices or arithmetic results depend on input, the runtime checks their ranges as the program runs.

## Language design and rules

| Topic | What it covers |
| --- | --- |
| [Type system](/en/types/overview/) | How the compiler infers expression types and checks arguments and return values |
| [Programming paradigms](/en/paradigms/overview/) | How loops and functions work together and how the choice of approach affects evaluation counts and memory use |
| [Syntax profiles](/en/syntax/overview/) | How a project specifies when to include `let` in a declaration or `infer` when inferring a type |

The [v0.14.0 development reference](/en/reference/development/) covers type aliases, borrowing named products, maps, sets, hash indexes, indented blocks and settings for parentheses around conditions.

## Types and values

| Topic | Rules |
| --- | --- |
| [Types](/en/reference/types/) and [numeric conversions](/en/reference/numeric-conversions/) | Value ranges, literal types, exact conversions, rounding and saturation |
| [Strings](/en/reference/strings/) | UTF-8 bytes and Unicode scalar values, concatenation, comparison and escapes |
| [Arrays](/en/reference/arrays/) | Fixed and dynamic lengths, copies, updates and borrowed slices |
| [Tuples](/en/reference/tuples/) and [named product types](/en/reference/product-types/) | Grouping and destructuring values, default fields and update expressions |
| [Enums and `match`](/en/reference/enums-match/) | Variants and their payloads, guards and exhaustiveness checks |

## Declarations, expressions and control flow

| Topic | Rules |
| --- | --- |
| [Variables and bindings](/en/reference/variables/) and [constants and `const fn`](/en/reference/constants/) | Type annotations, reassignment, scope and compile-time evaluation |
| [Operators](/en/reference/operators/) | Arithmetic, comparison, logic, bit operations, precedence and evaluation order |
| [Control flow](/en/reference/control-flow/) | Branches, loops, `break`, `continue` and `defer` on block exit |
| [Functions](/en/reference/functions/) and [generics](/en/reference/generics/) | Arguments and return values, recursion, function values, type and array length parameters |
| [`Option`, `Result` and runtime failures](/en/reference/results/) | Continuing or returning early with `?` and `binding-else`, and which failures `attempt` can handle |

## Modules and I/O

[Modules](/en/reference/modules/) use `import` to bring declarations into scope and `pub` to make them available to other files. Look up functions in [Standard modules](/en/reference/standard-library/). [I/O and external connections](/en/reference/io/) and [Calling C functions](/en/reference/ffi/) describe which operations a program can request and how to authorize the connections at launch.

## Comments

`//` starts a comment that runs to the end of the line. Block comments delimited by `/*` and `*/` can nest. Each `*/` closes the innermost comment. Inside a string, the same characters are ordinary text.

In this example, both lines of the note are comments. The program prints `4` and then the literal text `/* text */`.

```cerune
/* Deal 12 cards.
   /* 3 players */ 4 cards each. */
print(12 / /* players */ 3);
print("/* text */"); // As written.
```

## Execution and verification

Save a named example under the file name shown. For example, save the constants example as `labels.ceru` and run `cerune run labels.ceru` in the same directory to see the number of labels per sheet. The [search examples](/en/examples/recipes/) compare a loop, recursion and a closure on the same input.

[How Programming Languages Work](/en/how/overview/) explains how the compiler interprets and runs an expression. The [Language Implementation Index](/en/internals/components/) links to the code that resolves names and checks types.

## Primary sources

- [Language reference](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.en.md)
- [CLI reference](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/cli.en.md)
- [Feature status and roadmap](https://github.com/Cerune-Lang/Cerune/blob/master/docs/design/language-roadmap.en.md)
