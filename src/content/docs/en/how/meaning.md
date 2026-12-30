---
title: Semantic analysis
description: Trace a function call to its declaration, then check the number and types of the arguments.
---

## How it works

[Parsing](/en/how/parsing/) identified `price(4)` as a function call. Which function does it call? Can we pass it one integer?

During [semantic analysis](/en/internals/components/#semantic-analysis), the compiler checks the expressions and statements in the abstract syntax tree against declarations and the language's type rules. A function call illustrates two parts of this process.

- [Name resolution](/en/internals/components/#name-resolution) connects a use of a name to its declaration. The [scope](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.3) of a declaration is the part of the program where you can use that name to refer to it.
- [Type checking](/en/internals/components/#type-checker) compares the type a function expects with the type of the expression the caller supplies. The language's [type system](/en/how/types/) determines which combinations are valid.

A compiler can keep a table of the names in scope and their declared types. When it looks up a name, it can also find its type. This is a **symbol table**. [Cornell's compiler notes](https://www.cs.cornell.edu/courses/cs4120/2023sp/notes/semantic/) show how the table changes with scope.

In [the shopping cart example](/en/how/semantics/), removing `mut` from `cart.ceru` caused an error at the assignment. Semantic analysis checks whether the variable can be reassigned.

## Semantic analysis in Cerune

Run `price.ceru` with Cerune v0.13.0. On line 1, `units` is a **parameter**, the name the function gives to the value it receives. On line 5, `4` is the **argument** supplied by the caller.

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

| Where to look | What the declarations and types tell us |
| --- | --- |
| `units` on line 2 | This refers to the parameter `units: i64` on line 1. The multiplication uses the item count as an `i64`. |
| `price(4)` on line 5 | The function `price` on line 1 takes one `i64`. Cerune treats `4` as an `i64` here, so both the argument count and the type match. |
| `print` on line 5 | This is a Cerune output statement. The return type `-> i64` of `price` tells us that the expression being printed has type `i64`. |

Cerune [registers function names](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/semantic.rs#L521-L529) and [records each function's parameters](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/semantic.rs#L587-L601). To [check a call](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/semantic.rs#L2442-L2476), it looks up the declaration by name and checks the number and types of the arguments. The compiler then uses the resolved names and expression types to build an intermediate representation.

## Name and type errors

Try each replacement for line 5 of the original program and run `cerune run price.ceru`. Both diagnostics point to `5:13`, the start of the argument.

| New line 5 | How to read the diagnostic |
| --- | --- |
| `print(price(units));` | `unknown binding` means the compiler can't find a declaration of `units` in scope here. The parameter is in scope only inside the body of `price`. |
| `print(price(true));` | `expects i64, found bool` tells you that the parameter has type `i64` and the argument `true` has type `bool`. |

In the first example, insert `units: i64 = 4;` just before `print(price(units));`. The caller's `units` now refers to the new declaration. The `units` on line 2 still refers to the parameter. The call passes the value `4`, and the program prints `14` again.

Restore the original program. Use the [intermediate representations](/en/how/ir/) to find the parameter `units` and its type `i64` in the multiplication.
