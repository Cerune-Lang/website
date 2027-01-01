---
title: CLI
description: How the Cerune CLI checks and runs source files and produces intermediate representations, generated code, observations and distribution files.
---

In the Cerune command-line interface (CLI), the command after `cerune` selects the operation. `run` executes a source program. `emit-*` writes a representation from a particular stage. `build` prepares files you can run later, and `release` packages them for distribution.

Run these examples from the [v0.13.0 source directory](/en/guide/getting-started/#repository-examples). The [Language Implementation Index](/en/internals/components/) explains the intermediate representations and links to their implementations.

## Validation and execution

| Command | Purpose |
| --- | --- |
| `lsp` | Check a document sent by an editor. [Start a project session](/en/guide/projects/) to follow imports |
| `check` | Parse, validate semantics, and type-check without running |
| `run` / `run-ir` | Execute Cerune IR (HIR) directly |
| `run-mir` | Execute MIR independently |
| `run-vm` | Lower to bytecode and execute in the VM |
| `compute` | [Apply one function across arrays and compare with GPU output](/en/guide/compute/) |
| `--version` | Show the version |

```sh
cerune check examples/hello.ceru
cerune run examples/hello.ceru
cerune run-vm examples/hello.ceru
```

`run-ir` is an alias for `run`. In this example both `run` and `run-vm` print `42`.

## Intermediate representations and sources

| Command | Output |
| --- | --- |
| `emit-sources` | JSON containing source text, file names and module information |
| `emit-ir` | Readable HIR with resolved types and references (`.ceir`) |
| `emit-mir` | MIR blocks and instructions as text |
| `emit-lir` | x86-64 LIR as text (requires `--target`) |
| `emit-bytecode` | Human-readable VM instructions (`.cebc`) |

```sh
cerune emit-ir examples/hello.ceru
cerune emit-mir examples/hello.ceru -o hello.mir.txt
cerune emit-sources examples/modules/main.ceru -o sources.json
```

Text-producing `emit-*` commands normally write to stdout and accept `-o`. `emit-sources` includes full source contents, so review before sharing.

See [VM and Bytecode](/en/internals/vm/) for bytecode generation and VM execution details.

## SSA conversion and direct execution

For `emit-mir` and `run-mir`, put `--ssa` after the file name. The first command prints the original MIR followed by [SSA](/en/internals/ssa/). The second runs SSA directly.

```sh
cerune emit-mir examples/hello.ceru --ssa
cerune run-mir examples/hello.ceru --ssa
```

`emit-lir`, `emit-asm`, `emit-obj` and `observe` also accept `--ssa`. To optimize the program, explicitly select an [optimization pass](/en/how/optimization/).

## Code generation

| Command | Artifact |
| --- | --- |
| `emit-c` | C (`.c`) |
| `emit-llvm` | LLVM IR (`.ll`) |
| `emit-wgsl` | WGSL that applies the function selected with `--function` at each index |
| `emit-qbe` | QBE IL (`.ssa`) |
| `emit-wat` | WebAssembly Text (`.wat`) |
| `emit-asm` | x86-64 assembly (`.s`) |
| `emit-obj` | Native object (`.o` / `.obj`) |

```sh
cerune backends
cerune emit-c examples/hello.ceru -o hello.c
cerune emit-llvm examples/hello.ceru --target x86_64-unknown-linux-gnu -o hello.ll
```

`backends` lists the available C, LLVM, QBE and WAT outputs, their targets and the tools used after generation. A status of `unchecked` means you still need to test linking or execution on your system. For example, compile the C output with a C compiler, or convert WAT with `wat2wasm` and load it in a host with the required imports.

C output for subprocesses, TCP or SQLite needs `--target` and the matching runtime. `emit-llvm`, `emit-qbe`, `emit-lir` and `emit-obj` require `--target`. Choose `x86_64-unknown-linux-gnu` or `x86_64-pc-windows-msvc`. `emit-obj` also requires `-o`. If you omit `--target` for `emit-asm`, the output targets Windows regardless of the host OS.

`.ssa` is the file extension for QBE IL. The Cerune option `--ssa` selects the conversion from MIR to SSA. See [LIR and native code generation](/en/internals/lir-native/) for the x86-64 path.

## Compiler observations (observe)

`observe` saves sources, HIR, MIR, annotated assembly and a manifest from one compilation. Supply both `--target` and `-o` and choose a new directory name.

```sh
cerune observe examples/hello.ceru --target x86_64-unknown-linux-gnu -o hello-observe
```

Add `--ssa` and `--lir` to record those stages too. `observe` records compile-time information. Use an [execution trace](/en/cli/trace/) to examine calls and the expression that stopped execution.

<span id="run-image"></span>

## Saving and running instructions

`build ir` and `build vm` save instructions and source text in JSON. `run-image` checks the JSON for the selected route and runs the saved instructions. `emit-ir` and `emit-bytecode` produce text for reading the instructions.

Build [packet_counter.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/packet_counter.ceru) for both routes. Choose new file names.

```sh
cerune build ir examples/packet_counter.ceru --include-sources -o packet.ir.json
cerune build vm examples/packet_counter.ceru --include-sources -o packet.vm.json
cerune run-image ir packet.ir.json
cerune run-image vm packet.vm.json
```

After `packet counter`, both runs print the original number `9223372036854775808` and the updated copy `9223372036854775809`. The program also checks that both packets carry the same text.

**Saved files include the full source.** Review comments and strings before sharing. Inspect the IR file you just built, then package it in a new `packet-kit` folder.

```sh
cerune inspect-image ir packet.ir.json
cerune release ir packet.ir.json --include-sources -o packet-kit
cerune inspect-release ir packet-kit --json
cerune run-image ir packet-kit/program.ir.json
```

`inspect-release` checks the instructions, source, manifest and SHA-256 hashes. Confirm who supplied the files before running them with `run-image`. [Saving and distributing programs](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/owned-routes.en.md)

:::note[Moving to the v0.14.0 development build]
In the [predicate example](/en/types/functions/#predicate-evaluation-order), the helper for `invoke` passes arguments directly to the target function. For programs that include such a call, `build ir` uses IR 76 and `build vm` uses VM 69. Run `inspect-image` with `--json` to check `format_version`. The development build of `run-image` also reads calls saved in IR 70 and VM 63.

`run-image` checks the version and text of each bundled standard module. For example, when the text of `std:collections::ordered` from v0.13.0 or `std:collections::transform` from an earlier development build has changed, the diagnostic reads `standard module version or text differs`. Run `build ir` or `build vm` with the [development compiler](/en/examples/preview/#run-the-development-compiler-from-source), the original source and a new output name.
:::

## Format, build and distribute

| Command | Result |
| --- | --- |
| `fmt examples/hello.ceru` | Print [formatted source](/en/syntax/formatting/). Check with `--check` or save with `--write` |
| `build native` | Link the object using the specified Clang and save the executable and link record |
| `release native` | Package a successful build with runtime requirements and SHA-256 hashes |
| `project` | [Run, test and distribute a named app](/en/guide/projects/) |

Example for Linux x64 with Clang at `/usr/bin/clang-22`. Choose fresh directory names for the outputs.

```sh
cerune build native examples/hello.ceru --target x86_64-unknown-linux-gnu --linker /usr/bin/clang-22 -o hello-build
cerune release native hello-build -o hello-release
./hello-release/build/program
```

Inspect the instructions before linking with `emit-lir`. Direct execution with `run-lir` is unavailable.

## Diagnostics and limits

`--diagnostic-format runtime-v1` reports a stop reason, node number and source location. `--array-heap-limit` and `--string-heap-limit` each default to 64 MiB. `--call-depth-limit` accepts 1 to 128 active calls and defaults to 128.

```sh
cerune run examples/runtime_failures/hello_cerune.ceru --diagnostic-format runtime-v1
cerune run examples/dynamic_arrays/copy.ceru --array-heap-limit 1024
```

The first command stops on overflow. [Read the diagnostic](/en/internals/overview/) alongside the output. The second limits dynamic array storage to 1,024 bytes.

[Commands and options](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/cli.en.md) · [Native build](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/native-build.en.md)
