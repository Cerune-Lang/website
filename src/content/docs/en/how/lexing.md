---
title: Lexical analysis
description: Follow a price calculation in Cerune to see how a compiler recognizes keywords, names, integers and symbols in source text.
---

## How lexical analysis works

`units` has five letters but represents one name in a program. During **lexical analysis**, a compiler reads the source from the beginning, recognizing names, numbers and symbols. Each unit it identifies and classifies is a **token**.

When reading `units*3`, the lexer reaches `*` and knows the name has ended. The `*` is an operator and `3` is an integer. The [LLVM tutorial](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl01.html) shows how to read the characters of a name and check whether it is a keyword.

## Read line 2 in Cerune

The base price is 2 and each item costs 3. Save the program as `price.ceru` and run it with Cerune v0.13.0 to calculate the price for four items.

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

This table illustrates just the tokens on line 2. Count columns from 1, including the four leading spaces.

| Starting column | Text | Kind |
| ---: | --- | --- |
| 5 | `return` | Keyword |
| 12 | `2` | Integer |
| 14 | `+` | Addition sign |
| 16 | `units` | Name (identifier) |
| 22 | `*` | Multiplication sign |
| 24 | `3` | Integer |
| 25 | `;` | End of statement |

Cerune’s [`Token`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/lexer.rs#L79-L83) records the kind and the location in the source. The [lexer](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/lexer.rs#L416-L449) reads each word in full. The keyword `return` gets the kind `Return`. The name `units` gets the kind `Identifier`.

## Try changing spaces and symbols

Replace only line 2. Save the file and run the same command after each change. Keep the four leading spaces both times.

| New line 2 | What to expect |
| --- | --- |
| `return 2+units*3;` | The same seven tokens occur in the same order. The output is `14`. |
| `return 2 + units @ 3;` | The message says `unexpected character '@'`. The location `2:22` points to `@` on line 2, column 22. |

In the first edit, [skipping whitespace](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/lexer.rs#L132-L150) leaves the same numbers and symbols. In the second, the lexer [reports the location of the unrecognized character](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/lexer.rs#L452-L465).

Restore the original line 2 and continue to [parsing](/en/how/parsing/) to see how `+` and `*` group the values in the expression.
