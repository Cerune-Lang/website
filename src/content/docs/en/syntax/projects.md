---
title: Check a project's syntax profile
description: Set declaration rules in Cerune.toml, compare a standalone run with a project check and apply the same settings in your editor.
---

Build an app that prints `review` when a parcel weighs more than 500 g. Your team wants `let` on each declaration and prefers to omit `infer` when the compiler infers a type. With [the v0.13.0 release](/en/guide/getting-started/), run the original program first, then check it against the team's settings.

## Set up the project and its entry point

Make a new working directory.

```sh
mkdir syntax-demo
cd syntax-demo
mkdir src
```

Save this file as `Cerune.toml` in `syntax-demo`. The `entry` field in `[targets.review]` connects the application name `review` to the first file Cerune reads. Use `[syntax]` to choose [how to write declarations](/en/syntax/overview/).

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

Use `required` to include a word, `forbidden` to omit it and `optional` to accept both forms.

Save the following file in `src`, the directory listed under `roots` in `[sources]`. On line 2 the compiler infers the type of `grams` from its initial value. Line 3 gives `limit` the explicit type `i64`.

```cerune title="syntax_project.ceru"
fn main() -> void {
    grams: infer = 550;
    limit: i64 = 500;
    if grams > limit {
        print("review");
    }
}
```

## Read the same file with two commands

From `syntax-demo`, run the file by name. A standalone `run` accepts any combination of spellings allowed by the grammar, even with a `Cerune.toml` nearby.

```sh
cerune run src/syntax_project.ceru
```

```text
review
```

Now check the application registered in `Cerune.toml`. The `--allow-read .` option grants access to the sources the project declares under the current directory.

```sh
cerune project check --manifest Cerune.toml --allow-read .
```

Cerune checks the grammar first. For example, `let grams: = ;` needs an initial value after `=`. The program above parses successfully, so Cerune checks the profile next.

The first diagnostic points to `src/syntax_project.ceru:2:5`, the start of `grams` on line 2, column 5. The suggested formatter option `--let show` adds `let` to declarations.

| Declaration on line 2 | Result of checking this declaration |
| --- | --- |
| `grams: infer = 550;` | Cerune asks for `let` before `grams`. |
| `let grams: infer = 550;` | Cerune points to `infer` on line 2, column 16 and suggests `--infer hide`. |
| `let grams: = 550;` | The declaration matches the profile. Cerune moves on to `limit`. |

## Preview and save the edits

Use `project fmt` to apply `[syntax]` to the file you name. Start with a preview.

```sh
cerune project fmt src/syntax_project.ceru --manifest Cerune.toml --allow-read .
```

The two declarations become `let grams: = 550;` and `let limit: i64 = 500;`. The type name on `limit` stays in place. Use `--write` to save the changes to this file, then check and run the project.

```sh
cerune project fmt src/syntax_project.ceru --manifest Cerune.toml --allow-read . --write
cerune project check --manifest Cerune.toml --allow-read .
cerune project run review --manifest Cerune.toml --allow-read .
```

The check reports `OK` for `review`. The application prints `review`, just as it did before formatting.

Try replacing line 2 with `let grams: i64 = true;` and running `project check` again. The declaration matches the profile, but the type checker finds a Boolean value (`bool`) where it expected an integer (`i64`). Restore `let grams: = 550;` when you finish.

## Which files use the profile?

| Files | How Cerune reads them |
| --- | --- |
| The entry point and project sources imported by relative path | `project check`, `project run`, `project build` and `project pack` apply `[syntax]` to the project sources each operation reads. |
| Dependencies imported with `pkg:` and their own relative imports | Cerune accepts the spelling supplied by the package. To check that package's profile, select its own `Cerune.toml`. |
| Standard modules imported with `std:` | Cerune uses the sources bundled with the compiler as supplied. |

## Get the same edits in your editor

In your [editor's LSP client](/en/guide/projects/#check-imports-in-an-editor), set the language ID to `cerune` and the working directory to `syntax-demo`. Use this command to start the language server.

```sh
cerune project lsp review --manifest Cerune.toml --allow-read .
```

Open `src/syntax_project.ceru` and delete `let` on line 2. The server checks the files that `review` reads, including unsaved edits, so a diagnostic appears on `grams` before you save. Run **Format Document** and save once `let` is back.

You can also request formatting for files in `src` that `review` has yet to import. The server treats a dependency file or a virtual document as a standalone document and preserves its choice of spellings. Restart the language server after editing `Cerune.toml`.

## Add block and condition settings in the development build

To try the [v0.14.0 development build](/en/examples/preview/#run-the-development-compiler-from-source), copy the `syntax-demo` directory next to `Cargo.toml`. Add these two lines to `[syntax]` in the copy of `Cerune.toml`.

```toml
blocks = "indent"
conditions = "parenthesized"
```

From the directory containing `Cargo.toml`, preview the changes with the development compiler.

```sh
cargo run --locked --bin cerune -- project fmt src/syntax_project.ceru --manifest syntax-demo/Cerune.toml --allow-read syntax-demo
```

The function starts with `fn main() -> void:` and the branch starts with `if (grams > limit):`. The `blocks` setting indents the bodies and `conditions` adds parentheses around the whole condition.

[Format a standalone file](/en/syntax/formatting/) to see which options correspond to each setting and how to check the formatted program.
