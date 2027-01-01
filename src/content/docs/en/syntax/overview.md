---
title: Syntax profiles
description: A syntax profile specifies which forms of a declaration, block, condition or function body a Cerune project or REPL accepts. Learn which choices affect spelling and which affect execution.
---

A **syntax profile** specifies which ways of writing the same operation a project or REPL accepts. For example, starting every declaration with `let` makes new names easy to spot among assignments. A team that prefers shorter declarations can omit `let` and use the `:` after the name to recognize a declaration.

## Grammar and project rules

Cerune’s grammar determines which forms a program can use. Use `[syntax]` in `Cerune.toml` for a project and `cerune repl syntax set` for [your REPL sessions](#choose-the-spellings-for-your-repl). An omitted setting in `Cerune.toml` takes its default value. A setting omitted from `repl syntax set` keeps its current value.

| Setting | Choice | Availability |
| --- | --- | --- |
| `let` | Include or omit `let` at the start of a declaration | Since v0.13.0 |
| `infer` | Include or omit `infer` after `:` when Cerune infers the type | Since v0.13.0 |
| `blocks` | Enclose the body in braces or end the header with `:` and indent the body | v0.14.0 development build |
| `conditions` | Enclose the whole condition in parentheses or omit the optional outer parentheses | v0.14.0 development build |
| `function_bodies` | Return one expression with a `return` statement or write it after `=>` | v0.14.0 development build |

[Project checks](/en/syntax/projects/) compare the source with these rules. The [formatter](/en/syntax/formatting/) uses the same rules to edit the source. All the forms follow the same rules for [type inference](/en/types/overview/), variable scope and evaluation order.

## Declarations and type inference

In all four declarations below, Cerune infers that `count` has type `i64` from the initial value `0`. You can choose whether to include `let` and `infer` independently.

| Start of declaration | Omit `infer` | Include `infer` |
| --- | --- | --- |
| Omit `let` | `mut count: = 0;` | `mut count: infer = 0;` |
| Include `let` | `let mut count: = 0;` | `let mut count: infer = 0;` |

`mut` lets you assign a new value to `count` later. The `:` in `count: = 0;` marks a declaration even when you omit `let`. The statement `count = 0;` assigns a value to an existing variable.

- Only the `let` setting applies to a declaration that names its type, such as `let mut count: i64 = 0;`. Parameters and constants follow their own declaration rules.
- When you name the elements of a tuple with `(x, y): = pair;`, `let` goes before `(` and `infer` goes after `):`.
- Both settings apply to variables declared in a `for` initializer. In `for (i:, grams: in borrow weights)`, the index `i` and the element `grams` each have their own declaration.
- In a `binding-else` declaration that extracts fields from an enum value, the `let` setting applies to the start of the declaration. In the pattern `E::A { x: n }`, `x: n` binds the value of field `x` to the name `n`. It keeps that form under every `infer` setting.

## Blocks and conditions

The v0.13.0 release already accepts both `if grams > 500` and `if (grams > 500)`. In the v0.14.0 development build, `if (grams > 500):` combines parentheses around a condition with a `:` introducing an indented body. The `conditions` setting applies to the condition and `blocks` to the body.

| Construct | `conditions` | `blocks` |
| --- | --- | --- |
| `if` statement and `else if` | The whole condition | Each branch, including `else` |
| `if` expression and its `else if` branches | The whole condition | Braces enclose the value in each branch |
| `while` | The whole condition | Loop body |
| `for` | The header requires parentheses | Loop body |
| Named functions, including `const fn` | The parameter list requires parentheses | A body written as a block of statements |

`blocks` applies to bodies that contain at least one statement. This includes the `else` clause that runs when a pattern fails to match in a `binding-else` declaration. Write an empty body as `{}`. Anonymous functions and `match` retain their braces.

Use spaces for indentation. The first statement starts farther to the right than the header. Align subsequent statements at the same level. Cerune skips blank lines and lines containing only comments when it reads the indentation of the next statement. Assignments and function calls used as statements still end with `;`. The formatter uses four spaces per level.

## Declarations and reassignment

This program counts parcels over 500 g with the [v0.13.0 release](/en/guide/getting-started/). The loop borrows the array with `borrow weights`. Each time through the loop, `grams` holds the next weight.

```cerune title="syntax_count.ceru"
weights: = [500, 550, 700, 480, 550];
mut count: = 0;
for (grams: in borrow weights) {
    if grams > 500 {
        count = count + 1;
    }
}
print(count);
```

```sh
cerune run syntax_count.ceru
```

```text
3
```

The parcel weighing exactly 500 g falls outside the count. Both 550 g parcels qualify, as does the 700 g parcel, for a total of three.

Replace line 2 with any of the four declarations in the table. The result is always `3`. Now remove `mut`. Cerune points to `count` on line 5 and reports an assignment to an immutable variable.

## Indentation and block membership

[Set up the v0.14.0 development compiler](/en/examples/preview/#run-the-development-compiler-from-source) and save this file next to `Cargo.toml`. The declarations now include `let` and `infer`, parentheses enclose the condition, and indentation marks each body.

```cerune title="syntax_indent.ceru"
let weights: infer = [500, 550, 700, 480, 550];
let mut count: infer = 0;
for (let grams: infer in borrow weights):
    if (grams > 500):
        count = count + 1;
print(count);
```

```sh
cargo run --locked --bin cerune -- run syntax_indent.ceru
```

```text
3
```

With `print(count);` aligned with `for`, the program prints once after the loop. Move the line four spaces to the right to align it with `if`. The program now prints after each parcel, giving `0`, `1`, `2`, `2` and `3` on successive lines.

Move the line back and change `grams > 500` to `grams >= 500`. The first parcel now counts, so the result is `4`. Moving the statement changed how often it ran. Changing the comparison changed which parcels counted.

## Return a single expression

In the v0.14.0 development build, a named `fn` or `const fn` containing only `return expression;` can use `=> expression;` after the return type. Compare the two forms of a function that checks whether a parcel weighs more than 500 g.

| `function_bodies` | Definition of `exceeds` |
| --- | --- |
| `block` | `fn exceeds(grams: i64) -> bool { return grams > 500; }` |
| `expression` | `fn exceeds(grams: i64) -> bool => grams > 500;` |

In both cases, `exceeds(500)` returns `false` and `exceeds(550)` returns `true`. The default, `either`, lets you choose per function. When using a `return` statement, choose braces or indentation with `blocks`.

Functions that run several statements or return `void` use blocks. Anonymous functions use braces. The [syntax profile comparison](/en/syntax/playground/) lets you change each of the five settings and see which lines the formatter edits.

## Run a multiline program at the prompt

Use `cerune repl` in the [v0.14.0 development build](/en/examples/preview/#run-the-development-compiler-from-source) to see which `if` an `else` belongs to. First, display your current REPL settings from the directory containing `Cargo.toml`.

```sh
cargo run --locked --bin cerune -- repl syntax show
```

The default profile, **Freeform**, lets you include or omit `let` in variable declarations and `infer` when Cerune infers the type (`optional`). Where the grammar allows both forms, you can also choose how to delimit a block, whether to parenthesize a condition and whether to write a function body as a single expression (`either`).

```toml
[syntax]
let = "optional"
infer = "optional"
blocks = "either"
conditions = "either"
function_bodies = "either"
```

The next example runs under Freeform. If you already have a custom profile, adapt the example to the settings shown above.

```sh
cargo run --locked --bin cerune -- repl
```

At the `cerune>` prompt, enter the lines below. Press Enter to add a line break. The prompt changes to `...` for subsequent lines. You can include blank lines and comments before entering `:run`.

```text
fn exceeds(grams: i64) -> bool => grams > 500;
grams: = 500;
mut label: = "pending";
if grams > 0:
    if exceeds(grams):
        label = "review";

    else:
        label = "ready";
print(label);
:run
:quit
```

The parcel weighs exactly 500 g, so the `else` aligned with the inner `if` runs and the program prints `ready`. Start another session and move both `else:` and the next line four spaces to the left. The `else` now belongs to the outer `if grams > 0:`. Since 500 is positive, `label` keeps its initial value of `pending`.

| Command on its own line | Effect |
| --- | --- |
| `:run` | Run the current program once and start collecting the next one |
| `:reset` | Clear the current input and start over |
| `:quit` | Discard the current input and exit |

At end of input (EOF), the prompt runs any remaining program once and exits. Each run starts fresh. Enter the definition of `exceeds` and its call before the same `:run` command. A line containing `:run` inside a block comment is part of the comment.

Each submission accepts up to 1 MiB of UTF-8, including line breaks. Imports are limited to bundled standard modules. The program starts with zero arguments and standard input at EOF. File, subprocess, database, TCP and FFI connections are unconfigured.

### Choose the spellings for your REPL

Check the same parcel with `let` and `infer` in both declarations and braces around the blocks. Enclose each condition in parentheses and write `exceeds` with a `return` statement. The `--function-bodies` option sets the field that `show` calls `function_bodies`.

Each `set` command saves only the options you specify. The settings persist across sessions. To keep your current preferences for later, record all five values from `show` first. To change your settings, leave the prompt with `:quit` and run these commands in your terminal.

```sh
cargo run --locked --bin cerune -- repl syntax set --let required --infer required --blocks braces
cargo run --locked --bin cerune -- repl syntax set --conditions parenthesized --function-bodies block
cargo run --locked --bin cerune -- repl
```

Enter this version at the `cerune>` prompt. The braces still pair the `else` with the inner `if`, so the program prints `ready` again.

```text
fn exceeds(grams: i64) -> bool { return grams > 500; }
let grams: infer = 500;
let mut label: infer = "pending";
if (grams > 0) {
    if (exceeds(grams)) {
        label = "review";
    } else {
        label = "ready";
    }
}
print(label);
:run
:quit
```

Start another session and change line 2 to `let grams: = 500;`. When you enter `:run`, Cerune points to the `:` on line 2 and reports that `infer` is required. To allow either spelling for type inference, change just that setting.

```sh
cargo run --locked --bin cerune -- repl syntax set --infer optional
cargo run --locked --bin cerune -- repl syntax show
```

The other four settings stay the same. In your next session, either version of line 2 gives `ready`. The REPL checks the program you submit with `:run` or at the end of input. [Project checks](/en/syntax/projects/) still use the settings in `Cerune.toml`.

The `:reset` command clears your current input and keeps your settings. To restore your own preferences, use the `set` commands above with the values you recorded. To return all five settings to Freeform, run the following command in your terminal.

```sh
cargo run --locked --bin cerune -- repl syntax reset
```
