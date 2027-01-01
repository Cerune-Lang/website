---
title: Project syntax rules
description: Specify which forms a project accepts in Cerune.toml. Learn which files the profile covers and how syntax, type and formatting checks work together.
---

The `[syntax]` section of `Cerune.toml` holds a project’s [syntax profile](/en/syntax/overview/). A team might require `let` at the start of each declaration and omit `infer` wherever Cerune infers the type. Readers can then look for the same cue in every file. Project checks, the formatter and editor diagnostics all use these settings.

## Permitted and forbidden forms

The v0.13.0 release lets you set `let` and `infer` independently. Each has the three choices below. A rule such as `infer = "required"` applies only to declarations with an inferred type. You can still name the type in `limit: i64 = 500;`.

| Setting | Accepted declarations | Formatter behavior |
| --- | --- | --- |
| `optional` (default) | Each declaration can include or omit the word | Keeps each choice |
| `required` | Only declarations that include the word | Adds the word where missing |
| `forbidden` | Only declarations that omit the word | Removes the word where present |

The v0.14.0 development build adds three settings. All default to `either`, which accepts both forms and preserves each choice during formatting.

| Setting | Applies to | Choices for a consistent spelling |
| --- | --- | --- |
| `blocks` | Nonempty bodies of named functions, `if` statements, loops and similar blocks | `braces` for braces or `indent` for indentation |
| `conditions` | Whole conditions in `if` statements, `else if`, `while` and `if` expressions | `parenthesized` to enclose the condition or `bare` to omit optional outer parentheses |
| `function_bodies` | Named functions, including `const fn`, containing only `return expression;` | `block` for a `return` statement or `expression` for `=> expression;` |

## Files covered by the profile

| Command or file | Rules in effect |
| --- | --- |
| Standalone `cerune run`, `check` and `fmt` | Accept all forms in the grammar, even with a nearby `Cerune.toml`. Formatting uses the command options. |
| `cerune repl` (development build) | Read your [REPL settings](/en/syntax/overview/#choose-the-spellings-for-your-repl) at startup and apply them to the programs you enter. The default is Freeform. |
| `project check`, `project run`, `project test`, `project graph`, `project build` and `project pack` | Apply `[syntax]` to the entry files read by that command and to project files reached through relative imports. |
| A dependency imported with `pkg:` and its relative imports | Read the files as supplied. To check a dependency against its own rules, use its `Cerune.toml`. |
| A standard module imported with `std:` | Use the source bundled with the compiler. |

`project fmt` takes a single `.ceru` file under one of the `roots` in `[sources]`. Give its path relative to the project directory. You can format a new file before importing it.

## From parsing to type checking

1. As Cerune reads a file, it checks the grammar and module rules. For example, `let grams: = ;` needs an initializer after `=`.
2. Cerune checks the forms of declarations, blocks, conditions and function bodies against `[syntax]`. If several forms break a rule, the diagnostic points to the first one in the file.
3. Once the program passes those checks, Cerune resolves names and checks the types of expressions and variables.

`project check` reports problems in the file as written. If the file parses, `project fmt` can propose edits that fix profile violations. Adding `--check` to `project fmt` tests whether the source matches the proposed result, including spaces and line breaks.

## Declaration syntax and project checks

Use the [v0.13.0 release](/en/guide/getting-started/) to build an app that prints `review` when a parcel weighs more than 500 g. Start in a new directory.

```sh
mkdir syntax-demo
cd syntax-demo
mkdir src
```

Save `Cerune.toml` in `syntax-demo`. The `entry` field under `[targets.review]` associates the app name `review` with its entry file. The `[syntax]` section requires `let` and forbids `infer`.

```toml
schema = 1

[project]
name = "parcels"

[sources]
roots = ["src"]

[targets.review]
kind = "application"
entry = "src/syntax_project.ceru"

[syntax]
let = "required"
infer = "forbidden"
```

Save the program below in `src`. Cerune infers the type of `grams` from its initial value on line 2. Line 3 gives the type of `limit` explicitly as `i64`.

```cerune title="syntax_project.ceru"
fn main() -> void {
    grams: infer = 550;
    limit: i64 = 500;
    if grams > limit {
        print("review");
    }
}
```

### Standalone execution and project diagnostics

Run the file by name from `syntax-demo`. The standalone command accepts the original declarations.

```sh
cerune run src/syntax_project.ceru
```

```text
review
```

Now check the project. The `--allow-read .` option grants access to the sources the project specifies under the current directory.

```sh
cerune project check --manifest Cerune.toml --allow-read .
```

The first diagnostic points to `src/syntax_project.ceru:2:5`, the start of `grams` at line 2, column 5. If you add `let` and check again, the next diagnostic points to `infer`.

| Declaration on line 2 | Result of `project check` |
| --- | --- |
| `grams: infer = 550;` | Suggests `--let show` at `grams` |
| `let grams: infer = 550;` | Suggests `--infer hide` at `infer` on line 2, column 16 |
| `let grams: = 550;` | Reports a missing `let` on the next declaration, `limit` |

### Formatting edits and checks

The suggested options `--let show` and `--infer hide` work with the [standalone formatter](/en/syntax/formatting/). The project formatter reads both choices from `Cerune.toml`. Preview the changes first.

```sh
cerune project fmt src/syntax_project.ceru --manifest Cerune.toml --allow-read .
```

The declarations become `let grams: = 550;` and `let limit: i64 = 500;`. Save the edits with `--write`, then check and run the project.

```sh
cerune project fmt src/syntax_project.ceru --manifest Cerune.toml --allow-read . --write
cerune project check --manifest Cerune.toml --allow-read .
cerune project run review --manifest Cerune.toml --allow-read .
```

The check reports `OK` for `review`, and the app prints `review`. Now try each declaration below on line 2, keeping the rest of the file as formatted. Run `project check` again and repeat the `project fmt` command with `--check` in place of `--write`.

| Declaration on line 2 | `project check` | `project fmt` with `--check` |
| --- | --- | --- |
| `let grams:=550;` | Passes | Reports `needs formatting` because the formatter adds spaces |
| `let grams: i64 = true;` | Reports a `bool` value where `i64` is expected | Passes |

Restore `let grams: = 550;` when you finish.

## Editor diagnostics and formatting

In your [editor’s LSP client](/en/guide/projects/#checking-imports-with-the-language-server), set the language ID to `cerune` and the working directory to `syntax-demo`. Start the language server with this command.

```sh
cerune project lsp review --manifest Cerune.toml --allow-read .
```

Open `src/syntax_project.ceru` and remove `let` from line 2. A diagnostic appears at `grams` before you save. The server checks files read by `review` using your current edits. Use **Format Document** to restore `let`, then save.

The same rules apply when formatting new files in `src` before `review` imports them. The server checks dependency files and virtual documents individually and preserves their syntax choices when formatting them. Restart the server after changing `Cerune.toml`.

## Block and condition rules in the development build

To try the [v0.14.0 development build](/en/examples/preview/#run-the-development-compiler-from-source), copy the `syntax-demo` directory next to `Cargo.toml`. Add these three lines after `let` and `infer` under `[syntax]` in the copy of `Cerune.toml`.

```toml
blocks = "indent"
conditions = "parenthesized"
function_bodies = "expression"
```

In the copy of `src/syntax_project.ceru`, insert the following function at the top and change `if grams > limit {` inside `main` to `if over_limit(grams, limit) {`.

```cerune
fn over_limit(grams: i64, limit: i64) -> bool {
    return grams > limit;
}
```

Run the following commands one at a time from the directory containing `Cargo.toml`. The first check points to `{` on line 1, column 47 and suggests `--function-bodies expression`. The second command previews the edits for all five settings.

```sh
cargo run --locked --bin cerune -- project check --manifest syntax-demo/Cerune.toml --allow-read syntax-demo
cargo run --locked --bin cerune -- project fmt src/syntax_project.ceru --manifest syntax-demo/Cerune.toml --allow-read syntax-demo
```

The helper becomes `fn over_limit(grams: i64, limit: i64) -> bool => grams > limit;`. The `main` function runs several statements, so it starts with `fn main() -> void:`. The condition now reads `if (over_limit(grams, limit)):`. The outer parentheses enclose the whole condition and the inner ones enclose the function arguments.

Save the edits, check the project and run the app.

```sh
cargo run --locked --bin cerune -- project fmt src/syntax_project.ceru --manifest syntax-demo/Cerune.toml --allow-read syntax-demo --write
cargo run --locked --bin cerune -- project check --manifest syntax-demo/Cerune.toml --allow-read syntax-demo
cargo run --locked --bin cerune -- project run review --manifest syntax-demo/Cerune.toml --allow-read syntax-demo
```

The check reports `OK` for `review`, and the app prints `review`. Now change `function_bodies` to `"block"` and preview the edits again. With `blocks = "indent"`, the `over_limit` header ends in `:` and the next line contains the indented statement `return grams > limit;`.
