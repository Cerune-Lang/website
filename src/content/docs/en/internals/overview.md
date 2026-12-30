---
title: Compiler internals
description: Trace an addition and a failing expression back to source.
---

[How Programming Languages Work](/en/how/overview/) follows the price calculation in `price.ceru` from source code to execution. After exploring addition and multiplication in the [introduction to intermediate representations](/en/how/ir/), trace the addition in `hello.ceru` to the instructions that perform it.

The [lexer](/en/internals/components/#lexer) turns source text into tokens. The [parser](/en/internals/components/#parser) combines them into an [abstract syntax tree (AST)](/en/internals/components/#ast). Cerune builds [HIR](/en/internals/components/#hir) using the names and types resolved during [semantic analysis](/en/internals/components/#semantic-analysis). The command you choose determines which path to take from there.

```text
.ceru → HIR ┬─ run
            ├─ Bytecode → run-vm
            ├─ MIR ┬─ run-mir
            │      ├─ SSA → run-mir … --ssa
            │      │      └→ compute / emit-wgsl
            │      └─ [--ssa] → x86-64 LIR ┬─ ASM
            │                              └─ Object → link
            └─ C / LLVM IR / QBE IR / WAT
```

[HIR](/en/internals/ir/) · [MIR](/en/internals/mir/) · [SSA](/en/internals/ssa/) · [VM](/en/internals/vm/) · [LIR / Native](/en/internals/lir-native/)

The [Language Implementation Index](/en/internals/components/) lists the inputs, outputs and source files for each stage.

## Find the addition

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

## Preserve both forms

```sh
cerune observe examples/hello.ceru --target x86_64-unknown-linux-gnu --ssa --lir -o hello-observation
```

Choose a new directory. Compare `program.mir.txt` with `program.ssa.txt` and use `program.ssa-map.txt` to match their values. `observe` [saves the compiler output and exits](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/main.rs#L223-L251). Review the source text in `sources.json` before sharing it.

## Identify the failing expression

```sh
cerune run examples/runtime_failures/hello_cerune.ceru --diagnostic-format runtime-v1
cerune run-vm examples/runtime_failures/hello_cerune.ceru --diagnostic-format runtime-v1
```

Both print a greeting and the `f32` and `f64` results. Adding one to 255 as `u8` then causes `integer-overflow` before `99` can print. In the diagnostic, `node` identifies the expression and `bytes` locates it in the source. Compare the same file because changing line endings shifts byte offsets.

[Failure example](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/runtime_failures/hello_cerune.ceru) · [CLI reference](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/cli.en.md)
