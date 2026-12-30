---
title: Semantic analysis
description: Trace a function call and a parameter back to their declarations and see how scope affects which names you can use.
---

## How languages connect names to declarations

[Parsing](/en/how/parsing/) identified `price(4)` as a function call. Which declaration of `price` does it refer to? How many arguments can it take? Checking a program against its declarations is part of **semantic analysis**.

**Name resolution** connects a use of a name to the declaration it refers to. The [scope](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.3) of a declaration is the part of the program where its name is available. For example, a **parameter** in a function declaration names a value the function receives.

A compiler can record which names are available and the types they were declared with in a **symbol table**. [Cornell’s compiler notes illustrate how the table changes with scope.](https://www.cs.cornell.edu/courses/cs4120/2023sp/notes/semantic/)

## Trace the names in a Cerune program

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

Trace `units`, `price` and `print` in this price calculation.

| Use | What it refers to |
| --- | --- |
| `units` on line 2 | The parameter `units: i64` on line 1 gives the item count inside the function |
| `price` on line 5 | The function `fn price` on line 1 has one parameter. The caller supplies one argument, `4` |
| `print` on line 5 | A Cerune output statement that displays the value returned by `price(4)` |

Cerune [registers function names](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/semantic.rs#L521-L529) and [records the parameters of each function](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/semantic.rs#L587-L601). To [check a call](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/semantic.rs#L2442-L2476), it looks up the declaration by name and checks the number and types of the arguments.

## Use the same name in the caller

1. Change line 5 to `print(price(units));` and run the program again. The message `unknown binding` means the compiler found no declaration for `units` at `5:13`. The parameter `units` is in scope only inside the body of `price`.
2. Insert `units: i64 = 4;` just above that line. The caller’s `units` now refers to the new declaration. The `units` on line 2 still refers to the parameter. The caller passes the value `4`, and the program prints `14` again.

Restore the original program. Next, see how [type systems](/en/how/types/) determine the type of `units * 3`.
