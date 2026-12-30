---
title: Compiler internals
description: How Cerune lowers HIR for each execution route and traces instructions and diagnostics back to the source.
---

Cerune can run the same source program through several execution routes. Each starts from Cerune IR (HIR), a common representation that records resolved names, types and evaluation order. Source locations let you follow the same expression through later transformations and execution.

The [lexer](/en/internals/components/#lexer) turns source text into tokens. The [parser](/en/internals/components/#parser) combines them into an [abstract syntax tree (AST)](/en/internals/components/#ast). Cerune builds [HIR](/en/internals/components/#hir) using the names and types resolved during [semantic analysis](/en/internals/components/#semantic-analysis). The command you choose determines which path to take from there.

```text
.ceru → HIR ┬─ run / run-ir
            ├─ Bytecode → run-vm
            ├─ MIR ┬─ run-mir
            │      ├─ SSA ┬─ run-mir <file> --ssa
            │      │      └─ compute / emit-wgsl
            │      └─ x86-64 LIR → NativeProgram ┬─ emit-asm
            │                                    └─ emit-obj → link
            └─ C / LLVM IR / QBE IL / WAT
```

[HIR](/en/internals/ir/) · [MIR](/en/internals/mir/) · [SSA](/en/internals/ssa/) · [VM](/en/internals/vm/) · [LIR / Native](/en/internals/lir-native/)

The native backend accepts both the original MIR and MIR reconstructed from SSA. The C, LLVM, QBE and WAT backends each start from HIR.

[How Programming Languages Work](/en/how/overview/) explains why compilers use [intermediate representations](/en/how/ir/). The [Language Implementation Index](/en/internals/components/) lists the inputs, outputs and source files for each stage.

## HIR expressions and VM instructions

HIR represents a calculation as an expression. Bytecode lists the instructions the VM uses to load the operands, compute the result and store it.

Use [examples/hello.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/hello.ceru) to see how Cerune stores `count + additional` in `total`.

```sh
cerune emit-ir examples/hello.ceru
cerune emit-bytecode examples/hello.ceru
```

Here are the matching lines from v0.13.0.

```text
#4 %total@2: i64 = #5 add.i64(#6 %count@0:i64, #7 %additional@1:i64)

0004  load 0        ; count
0005  load 1        ; additional
0006  add.i64
0007  store 2       ; total
```

HIR node `#5` identifies the addition in this compilation. The VM loads both values, adds them at instruction `0006` and stores the sum in slot 2.

[Step through the stack and output](/en/guide/bytecode/)

## Instructions and source mappings across stages

`observe` saves representations from the same compilation. Add `--ssa` for SSA and its mapping to MIR and `--lir` for x86-64 instructions. Choose a new output directory.

```sh
cerune observe examples/hello.ceru --target x86_64-unknown-linux-gnu --ssa --lir -o hello-observation
```

Compare `program.mir.txt` with `program.ssa.txt` and use `program.ssa-map.txt` to match their values. `observe` [saves the compiler output and exits](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/main.rs#L223-L251). Review the source text in `sources.json` before sharing it.

## Runtime diagnostics and source locations

In a diagnostic, `node` identifies the expression and `bytes` locates it in the source. Compare runs of the same file because changing line endings shifts byte offsets.

```sh
cerune run examples/runtime_failures/hello_cerune.ceru --diagnostic-format runtime-v1
cerune run-vm examples/runtime_failures/hello_cerune.ceru --diagnostic-format runtime-v1
```

Both print a greeting and the `f32` and `f64` results. Adding one to 255 as `u8` then causes `integer-overflow` before `99` can print.

[Failure example](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/runtime_failures/hello_cerune.ceru) · [CLI reference](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/cli.en.md)
