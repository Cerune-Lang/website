---
title: Cerune IR (HIR)
description: How high-level intermediate representation records types and names, how to execute HIR and how to trace generated instructions back to source.
---

[Cerune IR (HIR)](/en/internals/components/#hir) is a high-level intermediate representation that records types and resolved names for statements and expressions. In the [pricing example](/en/how/ir/), you can see which parameter `units` refers to in `units * 3` and what type the product has. Both interpreters and code generators use this information.

## Position in the compiler

The compiler parses source code into an abstract syntax tree (AST) and resolves names and types to produce HIR. Subsequent steps depend on the execution method or the output you need.

```text
Cerune → AST → HIR
               ├─ run / run-ir
               ├─ MIR → run-mir / SSA / x86-64 LIR
               ├─ Bytecode → run-vm
               └─ C / LLVM IR / QBE IL / WAT
```

Cerune can generate C, LLVM IR, QBE IL, WAT and VM bytecode directly from HIR. For x86-64, it lowers [MIR](/en/internals/mir/) to LIR either directly or after converting MIR to SSA and back. It then builds a sequence of instructions called `NativeProgram`. The `emit-asm` command renders those instructions as assembly. The `emit-obj` command uses SASHIMI to encode them in an object file.

## What HIR retains

| Information | Representation in HIR |
| --- | --- |
| Expression types | Concrete types such as `i64`, `f32`, `string`, arrays and named types |
| Inference | The type inferred for each `infer` annotation |
| Name references | A binding ID pointing to a declaration, even when several declarations share a name |
| Numeric conversions | Source and destination types for each explicit conversion |
| Control flow | Conditions and branches of `if`, loop bodies for `while` and `for`, and `break` and `continue` statements |
| Source locations | A `NodeId` for each statement or expression and a `Span` locating it in the source |

For example, the declaration `value: infer = 42;` gives `value` the type `i64` in HIR. Interpreters and code generators use that type to select integer operations. MIR introduces basic blocks and temporaries. LIR determines register use and stack layout for x86-64.

## NodeId and source spans

A `NodeId` identifies a statement or expression within a compilation. The `emit-ir` command prints these IDs as `#0`, `#1` and so on. A `Span` identifies a range of UTF-8 bytes from the start offset up to but excluding the end offset. Even if two elements cover the same range, their IDs identify them individually.

IDs can change after a source edit or a compiler upgrade. Match them across HIR, MIR and generated instructions from the same compilation. The compiler marks operations it inserts as synthetic.

## Inspecting and saving HIR

The `emit-ir` command writes a human-readable listing to standard output. Use `-o` to save the listing to a file. Run these commands from the [v0.13.0 source directory](/en/guide/getting-started/#repository-examples).

```sh
cerune emit-ir examples/ir_execution.ceru
cerune emit-ir examples/ir_stages/control_flow.ceru -o control_flow.ceir
```

In the first listing, `%names@1` and `%saved@2` identify two variables of type `[string; 2]`. In `control_flow.ceir`, saved by the second command, `for.loop` contains the loop condition, body and update.

To save a small program for later execution, use [`build ir` and `run-image ir`](/en/cli/overview/#saving-and-running-instructions). With `--include-sources`, the JSON file contains executable HIR and the full source text. Give `-o` a new file name.

```sh
cerune build ir examples/ir_execution.ceru --include-sources -o greeting.ir.json
cerune run-image ir greeting.ir.json
```

## Direct execution of HIR

With `run` and `run-ir`, the HIR interpreter evaluates statements and expressions directly. With `run-vm`, Cerune generates bytecode from the same HIR and executes it on the VM. Both follow the same rules for evaluation order, short-circuiting, array copies and runtime failures.

```sh
cerune run examples/ir_execution.ceru
cerune run-ir examples/ir_execution.ceru
cerune run-vm examples/ir_execution.ceru
```

The example copies `names` to `saved` before changing `names[0]` to `"IR"`. The earlier `run-image ir` command and all three commands above print `Hello, IR`, `Hello, 世界` and `["Cerune", "世界"]` in order. The copy retains its original values.

## Correlating HIR with MIR and generated code

The short-circuit expression in `control_flow.ceru` shows how a branch affects the instructions that run.

```sh
cerune emit-ir examples/ir_stages/control_flow.ceru
cerune emit-mir examples/ir_stages/control_flow.ceru
cerune run-mir examples/ir_stages/control_flow.ceru
```

The MIR call corresponding to `#29 call %accept@0` in HIR carries the annotation `hir=#29`. When the left operand alone makes the condition true, execution skips this instruction. The only value `accept` prints is `2`. The program then prints the total, `4`.

Use `observe` to save HIR, MIR and annotated assembly from one compilation. Specify a target with `--target` and a new directory with `-o`. Create the parent directory `target` first.

```sh
cerune observe examples/ir_stages/control_flow.ceru --target x86_64-unknown-linux-gnu -o target/control-flow-observation
```

Compare IDs across `program.ceir`, `program.mir.txt` and `program.origins.s`. The file `sources.json` contains the full source text. Use an [execution trace](/en/cli/trace/) to inspect the branches taken at run time.

## Scope and primary sources

An integer type in HIR determines the range and operations of a value. The register width and instructions used to implement it depend on the target. When comparing instructions across stages, keep the compiler version, target and optimization choices the same.

- [Compiler architecture and Cerune IR](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/architecture.en.md)
- [IR Executor design](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/ir-executor.en.md)
- [Observability contract](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/observability.en.md)
- [IR stage examples](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ir_stages/README.en.md)
- [CLI guide](/en/cli/overview/)
