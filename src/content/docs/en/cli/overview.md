---
title: CLI
description: Cerune validation, execution, code emission, and observation commands.
---

The Cerune CLI validates source, executes intermediate representations, and generates code. For exact syntax and limitations see the [authoritative CLI reference](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/cli.en.md).

To find the call that led to an error, [match the trace to the failing expression](/en/cli/trace/).

Use the [Language Implementation Index](/en/internals/components/) to explore the [HIR](/en/internals/components/#hir) shown by `emit-ir` and the [virtual machine](/en/internals/components/#vm) used by `run-vm`.

## Validation and execution

| Command | Purpose |
| --- | --- |
| `lsp` | Check a document sent by an editor. [Start a project session](/en/guide/projects/) to follow imports |
| `check` | Parse, validate semantics, and type-check without running |
| `run` / `run-ir` | Execute Cerune IR directly |
| `run-mir` | Execute MIR independently |
| `run-vm` | Lower to bytecode and execute in the VM |
| `compute` | [Apply one function across arrays and compare with GPU output](/en/guide/compute/) |
| `--version` | Show the version |

```sh
cerune check examples/hello.ceru
cerune run examples/hello.ceru
cerune run-vm examples/hello.ceru
```

`run-ir` is an alias for `run`. To execute SSA directly, put the flag after the filename, as in `cerune run-mir examples/hello.ceru --ssa`.

## Intermediate representations and sources

| Command | Output |
| --- | --- |
| `emit-sources` | JSON inventory of dependency filenames and source contents |
| `emit-ir` | Cerune IR with resolved types and references |
| `emit-mir` | MIR observation text |
| `emit-lir` | Native LIR observation text (requires `--target`) |
| `emit-bytecode` | Bytecode text |

```sh
cerune emit-ir examples/hello.ceru
cerune emit-mir examples/hello.ceru -o hello.mir.txt
cerune emit-sources examples/modules/main.ceru -o sources.json
```

Text-producing `emit-*` commands normally write to stdout and accept `-o`. `emit-sources` includes full source contents, so review before sharing.

See [VM and Bytecode](/en/internals/vm/) for bytecode generation and VM execution details.

## Explicit SSA selection

`emit-mir --ssa` displays original MIR and SSA; `run-mir --ssa` executes SSA directly. `--ssa` is also available for Native output with `emit-lir`, `emit-asm`, and `emit-obj`, and for `observe` bundles. **Constructing SSA does not itself optimize the program.** See [SSA](/en/internals/ssa/).

## Code generation

| Command | Artifact |
| --- | --- |
| `emit-c` | C (`.c`) |
| `emit-llvm` | LLVM IR (`.ll`) |
| `emit-wgsl` | WGSL for a selected scalar function |
| `emit-qbe` | QBE IR (`.ssa`) |
| `emit-wat` | WebAssembly Text (`.wat`) |
| `emit-asm` | x86-64 assembly (`.s`) |
| `emit-obj` | Native object (`.o` / `.obj`) |

```sh
cerune backends
cerune emit-c examples/hello.ceru -o hello.c
cerune emit-llvm examples/hello.ceru --target x86_64-unknown-linux-gnu -o hello.ll
```

`backends` lists the available C, LLVM, QBE and WAT outputs, their targets and the tools used after generation. A status of `unchecked` means you still need to test linking or execution on your system. For example, compile the C output with a C compiler, or convert WAT with `wat2wasm` and load it in a host with the required imports.

LLVM and QBE require explicit `--target` for strings, dynamic arrays, output, checked operations, and similar features. Supported values are `x86_64-unknown-linux-gnu` and `x86_64-pc-windows-msvc`. `emit-obj` requires both `--target` and `-o`. Without `--target`, `emit-asm` produces Windows assembly regardless of the host OS.

See [LIR and Native Code Generation](/en/internals/lir-native/) for x86-64 LIR, assembly, and object generation.

## Compiler observations (observe)

`observe` saves sources, HIR, MIR, annotated assembly, and a manifest from the same compilation.

```sh
cerune observe examples/hello.ceru --target x86_64-unknown-linux-gnu -o target/hello-observe
```

Both `--target` and `-o` are required. The output directory must **not already exist**; create its parent first. Optional `--ssa` and `--lir` flags are supported. Source text is included, but program execution, external tools, and linking are not performed.

## run-image

Use `emit-ir` and `emit-bytecode` to read instructions. To run saved instructions, build a JSON file for each route. Try [packet_counter.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/packet_counter.ceru) from the [v0.13.0 source directory](/en/guide/getting-started/#repository-examples). Choose new output names.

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
Rebuild saved IR or VM files that include `std:collections::ordered` from v0.13.0 or `std:collections::transform` from an earlier development build. The `run-image` command checks both the version and text of each bundled module. A change in the text produces `standard module version or text differs`. Use the [development compiler](/en/examples/preview/#run-the-development-compiler-from-source) with `build ir` or `build vm` as above, specifying your original source and a new output name.
:::

## Format, build and distribute

| Command | Result |
| --- | --- |
| `fmt hello.ceru` | Print formatted source. Check with `--check` or save with `--write` |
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

```sh
cerune run examples/runtime_failures/hello_cerune.ceru --diagnostic-format runtime-v1
cerune run examples/dynamic_arrays/copy.ceru --array-heap-limit 1024
```

The first command stops on overflow and reports a reason, node number and source location. [Read the diagnostic](/en/internals/overview/) alongside the output. The second command limits array storage. `--array-heap-limit` and `--string-heap-limit` each default to 64 MiB. `--call-depth-limit` defaults to 128 active calls.

[Commands and options](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/cli.en.md) · [Native build](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/native-build.en.md)
