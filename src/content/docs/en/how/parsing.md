---
title: Parsing
description: Read a tree diagram of a price calculation, see how parentheses change the result and diagnose an incomplete expression.
---

## How it works

[Lexical analysis](/en/how/lexing/) gave us the tokens `2`, `+`, `units`, `*` and `3` in that order. Is the right side of `+` just `units` or the whole expression `units * 3`?

During [parsing](/en/internals/components/#parser), the compiler uses the grammar of the language to group tokens into expressions and statements. One rule that determines which expressions an operator joins is **operator precedence**.

A tree can show how one expression fits inside another. For example, two branches lead from an addition sign to the expressions on its left and right. A compiler can record these relationships between expressions and statements in an [abstract syntax tree (AST)](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl02.html).

## Parsing in Cerune

The base price is 2 and each item costs 3. The call on line 5 of `price.ceru` passes 4 as the number of items, `units`. Run the program with Cerune v0.13.0.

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

This diagram illustrates just the expression after `return` on line 2. At each operator, the upper branch points to the expression on the left and the lower branch to the expression on the right.

```text
+
├── 2
└── *
    ├── units
    └── 3
```

In Cerune, `*` has higher precedence than `+`. The `+` at the top of the tree joins `2` on the left with `units * 3` on the right. At runtime, `4 * 3` gives 12. Adding the base price of 2 gives 14.

In the [parser](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/parser.rs#L1738-L1795), the function that handles addition, `parse_additive`, calls `parse_multiplicative` to read the right side of `+`. This call groups `units * 3` into a single expression. Cerune records each operator and its two operands in a [`Binary`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/ast.rs#L609-L613) node.

The parser passes this tree to the next stage, semantic analysis. Following the left branch of `*` leads to the name `units`. The compiler can now look up its declaration and type.

## Parentheses and syntax errors

Change line 2 to `return (2 + units) * 3;`, save the file and run `cerune run price.ceru` again.

The [parentheses group the sum](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/parser.rs#L1978-L1987) into a single expression. Now `*` is at the top of the tree, with `2 + units` on the left and `3` on the right. The sum `2 + 4` gives 6. Multiplying by 3 changes the output to `18`.

Next, keep the four leading spaces and change line 2 to `return 2 + * 3;`. In the diagnostic `expected expression, found Star`, `Star` refers to the `*` at `2:16`. The lexer recognized the multiplication sign. The parser needs an expression to start immediately after `+`, and the multiplication is missing its left operand.

Put `units` back between `+` and `*`. Next, [semantic analysis](/en/how/meaning/) will tell us which declaration that name refers to.
