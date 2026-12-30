---
title: LIR and Native Code Generation
description: How Cerune lowers MIR to x86-64 LIR, builds a NativeProgram and generates assembly or ELF64 and COFF object files.
---

Cerune lowers [MIR](/en/internals/mir/) to an x86-64 [low-level intermediate representation (LIR)](/en/internals/components/#lir). It uses the register operations, stack layout and calling conventions in LIR to build a typed instruction sequence called `NativeProgram`. Both assembly and [object files](/en/internals/components/#object) come from that sequence.

## Native generation paths

```text
Cerune → AST → HIR → MIR
                     ├─ x86-64 LIR
                     └─ SSA → MIR + copy → x86-64 LIR  (--ssa)

x86-64 LIR
    ├─ emit-lir
    └─ NativeProgram
        ├─ emit-asm → .s
        └─ SASHIMI → emit-obj → .o / .obj
```

By default, Cerune lowers MIR directly to LIR. With `--ssa`, it converts MIR to SSA and then back to MIR, inserting `copy` instructions to pass values to successor blocks. The resulting MIR goes through the same lowering to LIR. The `--ssa` option selects how values are represented.

## What each stage does

| Stage | Responsibility |
| --- | --- |
| HIR → MIR | Make evaluation order, basic blocks, branches and ownership operations explicit. |
| MIR → x86-64 LIR | Select the calling convention, stack-frame layout and instructions for the specified target. |
| LIR → `NativeProgram` | Validate LIR and build a typed sequence of instructions including function entry and exit code, runtime checks and helpers. |
| `emit-asm` | Render the instructions in `NativeProgram` as assembly text. |
| `emit-obj` | Use SASHIMI to encode the same instructions in ELF64 or COFF with symbols and relocations. |
| `build native` | Invoke the specified Clang driver to link the executable and record the link. |

Type inference and generic instantiation are complete by the time Cerune builds HIR. MIR makes the operations needed for value copying explicit. Some LIR operations, including runtime checks or helpers for arrays and strings, expand into several machine instructions.

## Targets and calling conventions

The target selected by `--target` determines which arguments use registers or the stack and how the function sets up its stack frame.

| Target | Calling convention and object format |
| --- | --- |
| `x86_64-unknown-linux-gnu` | System V AMD64, ELF64 (`.o`) |
| `x86_64-pc-windows-msvc` | Windows x64, COFF (`.obj`) |

In this [argument layout example](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ir_stages/lir_layout.ceru), `pack` takes seven `i64` arguments and returns a value with two fields.

```cerune
type Pair { first: i64, last: i64, }

fn pack(a: i64, b: i64, c: i64, d: i64, e: i64, f: i64, g: i64) -> Pair {
    return Pair { first: a + b + c, last: d + e + f + g, };
}

value: Pair = pack(1, 2, 3, 4, 5, 6, 7);
print(value.first); // 6
print(value.last);  // 22
print("LIR → ASM");
```

For these seven integers, **arguments five through seven** use the stack on Windows. With System V, **only argument seven** uses the stack. Cerune's internal convention for returning a `Pair` between Cerune functions passes the address of the caller's return storage in `RAX`.

## LIR and assembly listings

The `emit-lir` command requires `--target`. The `emit-asm` command defaults to Windows x64 if you omit the target. Run these commands from the [v0.13.0 source directory](/en/guide/getting-started/#repository-examples) after creating the `target` directory for output.

```sh
cerune run examples/ir_stages/lir_layout.ceru
cerune emit-lir examples/ir_stages/lir_layout.ceru --target x86_64-unknown-linux-gnu
cerune emit-lir examples/ir_stages/lir_layout.ceru --target x86_64-pc-windows-msvc
cerune emit-asm examples/ir_stages/lir_layout.ceru --target x86_64-unknown-linux-gnu --annotate-origins -o target/lir_layout.s
```

The program prints `6`, `22` and `LIR → ASM` on separate lines. The LIR listing starts with `cerune-lir-observation-v1`. Within `pack`, inspect `StoreParameter` for argument locations and `frame-bytes` for the frame size. In this example, the frame takes 176 bytes on Linux and 208 bytes on Windows.

## Tracking source operations into machine code

The `--annotate-origins` option adds comments and labels to the assembly so you can match instructions to their source expressions. Here is how the first addition in `pack`, `a + b`, appears for the Linux target.

| Stage | Corresponding operation |
| --- | --- |
| HIR | `#3 add.i64` represents `a + b`. |
| MIR | Instruction `i2` in `bb0` carries the annotation `hir=#3`. |
| LIR | `i17: I64Binary(Add)` adds the operands and `i18: TrapIfOverflow(3)` checks for overflow. |
| Assembly | `addq %rcx, %rax` appears below the annotation `bb0 i2 -> lir 17`. |

The corresponding labels are retained as symbols in the object file. The compiler marks operations it inserts to implement the calling convention as `synthetic`.

## Object file generation and linking

The `emit-obj` command requires `--target` and `-o`. Cerune passes instructions, operands and symbols from `NativeProgram` directly to [SASHIMI](https://github.com/Cerune-Lang/Sashimi) in the same process. Use the original `.ceru` file as the input.

```sh
cerune emit-obj examples/ir_stages/lir_layout.ceru --target x86_64-unknown-linux-gnu --annotate-origins -o target/lir_layout.o
```

This command produces an ELF64 object file for Linux. Use [`build native`](/en/cli/overview/) to link an executable and resolve external symbols.

## LIR and assembly from one compilation

The `observe --lir` command saves a listing and annotated assembly derived from the same LIR. With `--ssa --lir`, you can compare the output from ordinary MIR with the output from MIR reconstructed from SSA. Specify the target with `--target` and a new directory name with `-o`.

```sh
cerune observe examples/ir_stages/lir_layout.ceru --ssa --lir --target x86_64-unknown-linux-gnu -o target/lir-observation
```

| Input | LIR | Assembly |
| --- | --- | --- |
| Ordinary MIR | `program.lir.txt` | `program.origins.s` |
| MIR reconstructed from SSA | `program.ssa.lir.txt` | `program.ssa.origins.s` |

The `manifest.json` file in this example uses the schema `cerune-observation-v4`. Review `sources.json` before sharing it because it contains the full source text.

## Validation and current limitations

The LIR validator checks block destinations, function and constant IDs, frame alignment and storage, target-specific argument placement, runtime settings and instruction origins. Tests that execute generated code also check pointer validity, value lifetimes and argument passing on actual hardware.

In v0.13.0, LIR supports inspection, validation and code generation. The `--reuse-registers` option is available with `emit-asm`, `emit-obj` and `observe`. Under specific conditions, it skips a load when a store is immediately followed by a read from the same location into the same register at the same width.

## Primary sources and examples

- [LIR observation and structural validation](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/lir-observation.en.md)
- [Native lowering from MIR](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/native-mir.en.md)
- [Inspecting assembly and machine code](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/native-code.en.md)
- [How Cerune passes instructions to SASHIMI](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/native-encoder.en.md)
- [native_calls.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ir_stages/native_calls.ceru)
