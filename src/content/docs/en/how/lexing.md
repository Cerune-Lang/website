---
title: Lexical analysis
description: Why does the price stay the same when you remove spaces? Follow how Cerune recognizes names and symbols and tracks their positions in the source.
---

## How it works

[Evaluation order and short-circuiting](/en/how/evaluation/) determine which parts of an expression run and when. How does a compiler read that expression in the first place? The part of the compiler that reads source code and checks the language's grammar and type rules is called the **front end**.

In `units*3`, where does the name end? During [lexical analysis](/en/internals/components/#lexer), a compiler reads the source one character at a time, grouping characters into names, numbers and symbols. Each group gets a classification. We call each of these units a [token](/en/internals/components/#token).

All five letters in `units` can be part of a name. The multiplication sign `*` ends the name. The three tokens are `units`, `*` and `3`, in that order. The [LLVM tutorial](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl01.html) shows how a lexer reads a whole name before checking whether it's a keyword.

## Lexical analysis in Cerune

The base price is 2 and each item costs 3. Save this program as `price.ceru` and run it with Cerune v0.13.0 to calculate the price of four items.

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

This table illustrates the tokens on line 2. Count columns from 1, including the four leading spaces.

| Starting column | Text | Kind |
| ---: | --- | --- |
| 5 | `return` | Keyword |
| 12 | `2` | Integer |
| 14 | `+` | Addition sign |
| 16 | `units` | Name (identifier) |
| 22 | `*` | Multiplication sign |
| 24 | `3` | Integer |
| 25 | `;` | End of statement |

Cerune's [lexer](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/lexer.rs#L416-L449) reads each word in full. It classifies the keyword `return` as `Return` and the name `units` as `Identifier`.

Each [`Token`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/lexer.rs#L79-L83) records its kind and location in the source. The lexer passes the tokens to the parser in the order it read them. The locations let the parser point to a particular character if it finds an error in the expression.

## Whitespace and lexical errors

Replace only line 2, keeping the four leading spaces. Save the file and run the same command after each change.

| New line 2 | Result |
| --- | --- |
| `return 2+units*3;` | The same seven tokens appear in the same order. The output is `14`. |
| `return 2 + units @ 3;` | The message says `unexpected character '@'`. The location `2:22` points to `@` on line 2, column 22. |

The lexer [skips whitespace](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/lexer.rs#L132-L150), so removing the spaces around these operators leaves the expression intact. The start of `units` moves from column 16 to column 14. The space between `return` and `2` keeps the two tokens apart. Joining them would give the lexer a single name, `return2`.

In the second example, `@` is the [character the lexer can't recognize](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/lexer.rs#L452-L465). Replace it with the multiplication sign `*` to restore the price formula.

Next, see how [parsing](/en/how/parsing/) determines which part of the expression belongs on the right of `+`.
