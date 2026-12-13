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

## Pin library dependencies

Use `project pack` to create a `.cerupkg` library and `project catalog` to list names, versions and SHA-256 hashes. Consumers can use `project fetch` with an approved HTTPS registry. `project lock` records the selected versions and source hashes in `Cerune.lock`.

## Build and distribute

Use `--plan` with `project build native` to inspect the entry point, target, linker and output path. Under `project release`, `plan` selects apps, `verify` checks required tests and executables, and `package` checks the results after unpacking.

[Manifests, dependencies and distribution](https://github.com/Cerune-Lang/Cerune/blob/v0.10.0/docs/design/project-core.en.md) · [CLI](/en/cli/overview/)
