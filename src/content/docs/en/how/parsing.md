---
title: Parsing
description: Use a tree diagram to explore precedence in a Cerune price calculation, then add parentheses and compare the results.
---

## How parsing works

[Lexical analysis](/en/how/lexing/) gave us five tokens for the expression on line 2. They are `2`, `+`, `units`, `*` and `3`. Is the right side of `+` just `units` or the entire expression `units * 3`?

During **parsing**, the compiler uses the grammar of the language to group tokens into expressions and statements. **Precedence** is one rule that determines how operators group their inputs. A compiler can represent these groups in an [abstract syntax tree (AST)](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl02.html).

## Read the price expression in Cerune

Run `price.ceru` with Cerune v0.13.0. The base price is 2 and each item costs 3. The call passes 4 as the number of items, `units`.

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

This diagram illustrates only the expression after `return` on line 2. For each operator, the upper branch is the expression on its left and the lower branch is the expression on its right.

```text
+
├── 2
└── *
    ├── units
    └── 3
```

In Cerune, `*` has higher precedence than `+`. The `+` at the top of the tree joins `2` on the left with `units * 3` on the right. At runtime `4 * 3` gives 12. Adding the base price of 2 gives 14.

In the [parser](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/parser.rs#L1738-L1795), `parse_additive` calls `parse_multiplicative` to read the right side of `+`. That call groups `units * 3` into one expression. Cerune records the operator and both expressions in [`Binary`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/ast.rs#L609-L613).

## Try adding parentheses

Change line 2 to `return (2 + units) * 3;`, save the file and run `cerune run price.ceru` again.

The [parentheses group the sum](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/parser.rs#L1978-L1987) into a single expression, so `*` is now at the top of the tree. The sum `2 + 4` gives 6. Multiplying by 3 changes the output to `18`.

Now try `return 2 + * 3;` on line 2. Keep the four leading spaces. The location `2:16` points to `*`. The diagnostic `expected expression, found Star` means that the parser found the multiplication sign `*` where it needed an expression on the right of `+`.

Restore the original line 2. Continue to [semantic analysis](/en/how/meaning/) to find the declaration that the name `units` refers to.
