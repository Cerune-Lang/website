---
title: Projects
description: Run a named app and test both output and expected failures.
---

## Open the counter

Start in the folder where you [created your first project](/en/guide/getting-started/#create-a-project). List the targets in the counter project.

```sh
cd my-counter
cerune project list --manifest Cerune.toml
```

In `Cerune.toml`, `[targets.count]` associates the name `count` with `src/main.ceru`. The arguments and expected results live in `Cerune.test.toml`.

## Compare input and output

```sh
cerune project test preview --manifest Cerune.toml --tests Cerune.test.toml
cerune project check --manifest Cerune.toml --allow-read .
cerune project run count --manifest Cerune.toml --allow-read . -- -2
cerune project test --manifest Cerune.toml --tests Cerune.test.toml --allow-read .
```

Use `preview` to see which tests and execution routes will run. `--allow-read .` lets the compiler read declared sources here. The app receives `-2` after `--`, adds one and prints `-1`.

| Test | What to check |
| --- | --- |
| `count-unit` | Check the counter calculation in HIR |
| `next-negative` | Pass a negative argument through the VM and compare output |
| `next-overflow` | Check the overflow reason, location and output before the stop |

`next-overflow` runs on HIR, MIR, SSA and the VM. It passes when `integer-overflow` occurs at line 2, column 12 of the generated `src/counter.ceru` and the preceding output matches.

## Format declarations for a project

Run this command in `my-counter` to preview the formatted file. Append `--write` to save it.

```sh
cerune project fmt src/main.ceru --manifest Cerune.toml --allow-read .
```

For example, set `let = "required"` and `infer = "forbidden"` under `[syntax]` in `Cerune.toml`. The formatter turns `x: infer = 0;` into `let x: = 0;`. Project checks and editor formatting use these settings too. [Spelling options](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/syntax-profile.en.md)

## Check imports in an editor

Configure an LSP client for `.ceru` files with language ID `cerune`. Set its working directory to `my-counter` and use this launch command.

```sh
cerune project lsp count --manifest Cerune.toml --allow-read .
```

The server reads declared sources under the allowed directory. For a single document and bundled modules, launch `cerune lsp`. [Editor configuration](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/cli.en.md)

## Compare eight runs with the same clock readings

From the [v0.13.0 source directory](/en/guide/getting-started/#repository-examples), run [two tests](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/project_timing/Cerune.test.toml) on HIR, MIR, SSA, four SSA optimizations and the VM.

```sh
cerune project test --manifest examples/project_timing/Cerune.toml --tests examples/project_timing/Cerune.test.toml --allow-read examples/project_timing
```

The `elapsed` test supplies 0 and 77 ns, so every run should report 77 ns. The `short` test supplies only 0. Each run must print `sum` and stop at line 16, column 15 with `clock-samples-exhausted`. Expect 16 passes.

## Pin library dependencies

Use `project pack` to create a `.cerupkg` library and `project catalog` to list names, versions and SHA-256 hashes. Consumers can use `project fetch` with an approved HTTPS registry. `project lock` records the selected versions and source hashes in `Cerune.lock`.

## Build and distribute

Use `--plan` with `project build native` to inspect the entry point, target, linker and output path. Under `project release`, `plan` selects apps, `verify` checks required tests and executables, and `package` checks the results after unpacking.

[Manifests, dependencies and distribution](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/project-core.en.md) · [CLI](/en/cli/overview/)
