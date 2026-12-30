---
title: Projects
description: Register targets, run an app, test output and runtime errors, configure the editor, pin dependencies and prepare a release.
---

A Cerune **project** describes its apps and tests in `Cerune.toml`. This file specifies where to find the sources and which file to start from for each app or test. The examples below use the v0.13.0 release.

## Targets and entry files

A **target** is an app or test registered under a name. In `Cerune.toml`, `[targets.count]` associates the app name `count` with its entry file, `src/main.ceru`.

To list the targets in [your first project](/en/guide/getting-started/#create-a-project), start in the directory that contains `my-counter`.

```sh
cd my-counter
cerune project list --manifest Cerune.toml
```

The default app is `count`. The project also has two test targets, `count-test` and `count-overflow`.

## Running an app and checking expected results

Each test in `Cerune.test.toml` specifies a target, any arguments, the expected output and how the program should finish. For a test that expects a runtime error, you can also specify the reason and location.

Use `project test preview` to see which targets and execution routes the tests will use. Run `project check` to check the targets, `project run` to try the app once and `project test` to run the full set of tests.

```sh
cerune project test preview --manifest Cerune.toml --tests Cerune.test.toml
cerune project check --manifest Cerune.toml --allow-read .
cerune project run count --manifest Cerune.toml --allow-read . -- -2
cerune project test --manifest Cerune.toml --tests Cerune.test.toml --allow-read .
```

The `--allow-read .` option lets the compiler read the declared sources under the current directory. The app receives `-2` after `--`, adds one and prints `-1`.

| Test | What to check |
| --- | --- |
| `count-unit` | In HIR, `counter::next(4) == 5` evaluates to `true` |
| `next-negative` | On the VM, the argument `-2` produces `-1` |
| `next-overflow` | The program prints `counting`, then stops on overflow when it adds one to the largest `i64` |

`next-overflow` runs on HIR, MIR, SSA and the VM. Each run passes when `integer-overflow` occurs at line 2, column 12 of the generated `src/counter.ceru` and the preceding output matches. The three tests produce six `PASS` lines when every run succeeds.

## Syntax profiles and declaration formatting

[Project syntax rules](/en/syntax/projects/) apply to project checks and to formatting in the CLI and editor. Specify the rules under `[syntax]` in `Cerune.toml`. For example, `let = "required"` and `infer = "forbidden"` require `let` at the start of declarations and omit `infer` when Cerune infers the type.

To try these settings in `my-counter`, replace `print(counter::next(4));` in `src/main.ceru` with two lines, `x: infer = 4;` followed by `print(counter::next(x));`. Preview the edits with this command.

```sh
cerune project fmt src/main.ceru --manifest Cerune.toml --allow-read .
```

The proposed declaration is `let x: = 4;`. Append `--write` to save the changes.

## Checking imports with the language server

The language server started by `project lsp` checks the selected target and the files it imports, including unsaved edits. For `count`, these include `src/main.ceru` and the file it imports, `src/counter.ceru`.

Configure an LSP client for `.ceru` files with language ID `cerune`. Set its working directory to `my-counter` and use this launch command.

```sh
cerune project lsp count --manifest Cerune.toml --allow-read .
```

The server reads declared sources under the allowed directory. For a single document and bundled modules, launch `cerune lsp`. [Editor configuration](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/cli.en.md)

## Tests with fixed clock readings

The `clock_samples_ns` setting supplies a sequence of times in nanoseconds. Each call to `time::monotonic_ns()` reads the next value. Repeating the same sequence lets you test elapsed time calculations and the case where the program runs out of readings.

From the [v0.13.0 source directory](/en/guide/getting-started/#repository-examples), run [two tests](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/project_timing/Cerune.test.toml) on eight routes each. The routes cover HIR, MIR, SSA, four individual SSA optimizations and the VM.

```sh
cerune project test --manifest examples/project_timing/Cerune.toml --tests examples/project_timing/Cerune.test.toml --allow-read examples/project_timing
```

The `elapsed` test supplies 0 and 77. It expects `sum`, the total `5550` and the elapsed time `77`, in that order. The `short` test supplies only 0. It expects `sum` followed by a `clock-samples-exhausted` stop on the second clock read at line 16, column 15. When every run succeeds, you see 16 `PASS` lines.

## Fetching and pinning dependencies

Use `project pack` to create a `.cerupkg` library and `project catalog` to list names, versions and SHA-256 hashes. Consumers can use `project fetch` with an approved HTTPS registry. `project lock` records the selected versions and source hashes in `Cerune.lock`.

## Building and distributing a release

Use `--plan` with `project build native` to inspect the entry point, target, linker and output path. Under `project release`, `plan` selects apps, `verify` checks required tests and executables, and `package` checks the results after unpacking.

[Manifests, dependencies and distribution](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/project-core.en.md) · [CLI](/en/cli/overview/)
