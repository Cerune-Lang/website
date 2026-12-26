---
title: Projects
description: Run a named app and test both output and expected failures.
---

## Create a counter

Start in a directory with no existing `my-counter` entry.

```sh
cerune project init my-counter
cd my-counter
cerune project list --manifest Cerune.toml
```

In `Cerune.toml`, `[targets.count]` associates the name `count` with `src/main.ceru`. The arguments and expected results live in `Cerune.test.toml`.

## Compare input and output

```sh
cerune project check --manifest Cerune.toml --allow-read .
cerune project run count --manifest Cerune.toml --allow-read . -- -2
cerune project test --manifest Cerune.toml --tests Cerune.test.toml --allow-read .
```

`--allow-read .` lets the compiler read declared sources here. The app receives `-2` after `--`, adds one and prints `-1`.

| Test | What to check |
| --- | --- |
| `count-unit` | Check the counter calculation in HIR |
| `next-negative` | Pass a negative argument through the VM and compare output |
| `next-overflow` | Check the overflow reason, location and output before the stop |

`next-overflow` runs on HIR, MIR, SSA and the VM. It passes when `integer-overflow` occurs at line 1, column 41 of the generated `src/counter.ceru` and the preceding output matches.

## Compare eight runs with the same clock readings

From the [v0.12.0 source directory](/en/guide/getting-started/), run [two tests](https://github.com/Cerune-Lang/Cerune/blob/v0.12.0/examples/project_timing/Cerune.test.toml) on HIR, MIR, SSA, four SSA optimizations and the VM.

```sh
cerune project test --manifest examples/project_timing/Cerune.toml --tests examples/project_timing/Cerune.test.toml --allow-read examples/project_timing
```

The `elapsed` test supplies 0 and 77 ns, so every run should report 77 ns. The `short` test supplies only 0. Each run must print `sum` and stop at line 16, column 15 with `clock-samples-exhausted`. Expect 16 passes.

## Check imports in an editor

Configure an LSP client for `.ceru` files with language ID `cerune`. Set its working directory to `my-counter` and use this launch command.

```sh
cerune project lsp count --manifest Cerune.toml --allow-read .
```

The server reads declared sources under the allowed directory. For a single document and bundled modules, launch `cerune lsp`. [Editor configuration](https://github.com/Cerune-Lang/Cerune/blob/v0.12.0/docs/reference/cli.en.md)

## Pin library dependencies

Use `project pack` to create a `.cerupkg` library and `project catalog` to list names, versions and SHA-256 hashes. Consumers can use `project fetch` with an approved HTTPS registry. `project lock` records the selected versions and source hashes in `Cerune.lock`.

## Build and distribute

Use `--plan` with `project build native` to inspect the entry point, target, linker and output path. Under `project release`, `plan` selects apps, `verify` checks required tests and executables, and `package` checks the results after unpacking.

[Manifests, dependencies and distribution](https://github.com/Cerune-Lang/Cerune/blob/v0.12.0/docs/design/project-core.en.md) · [CLI](/en/cli/overview/)
