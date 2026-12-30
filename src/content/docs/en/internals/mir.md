---
title: MIR
description: How Cerune MIR represents evaluation order, control flow, typed values and ownership, and how Cerune validates and executes MIR.
---

Cerune lowers statements and expressions in [HIR](/en/internals/ir/) to instructions in [MIR](/en/internals/components/#mir). It groups instructions into [basic blocks](/en/internals/components/#basic-block) and shows where control branches and which local or temporary holds each result.

## From HIR to MIR

```text
Cerune → AST → HIR → MIR
                     ├─ emit-mir / run-mir
                     ├─ SSA → run-mir <file> --ssa
                     │   └─ MIR + copy → x86-64 LIR
                     └─ x86-64 LIR
```

When lowering `if`, `while` and `for`, Cerune puts conditions, bodies, updates and exits in basic blocks. Block numbers identify where execution goes next. Ordinary MIR allows reassignment to a local variable.

Conversion to [SSA](/en/internals/ssa/) gives each new definition of a value its own name. For x86-64, Cerune can lower MIR directly to LIR. With SSA enabled it first converts SSA back to MIR, adding `copy` instructions to pass values to successor blocks. Both paths use LIR to build a [`NativeProgram`](/en/internals/lir-native/) for assembly or object file generation.

## MIR elements

| Element | Meaning |
| --- | --- |
| `bbN` | A basic block within a function |
| `%N` | A typed local or temporary |
| `iN` | An instruction index within a function |
| `jump` / `branch` | A destination block or a choice of blocks based on a condition |
| Terminator | A branch, return or other instruction at the end of a block |
| `hir=#N` | Corresponding HIR `NodeId` |
| `source=N bytes=A..B` | Source file ID and UTF-8 byte range |

These numbers apply within one compilation. For example, `i13` identifies a MIR instruction and `hir=#18` identifies the statement or expression in HIR that produced it.

MIR preserves types, including integer widths, floating-point precision, arrays and strings. For x86-64, LIR determines register use, stack layout and calling conventions.

## Evaluation order, control flow, and ownership

MIR makes the order of operations explicit and follows the evaluation order established in HIR.

- A branch evaluates the right operand of `&&` or `||` only when needed.
- In a `while` loop, `continue` returns to the condition. In a `for` loop with an update expression, `continue` enters the **update block**. A `break` jumps to the loop exit.
- Checked arithmetic, conversions and array bounds checks retain failure reasons and source locations.
- Allocation, element initialization and the operations that retain or release strings and arrays appear in execution order.
- Assignments to nested arrays evaluate and check each index before evaluating the right-hand side.

A `copy` instruction reads the contents of a local or temporary. When a value needs its own copy of array elements, MIR also shows the operations that copy those elements.

## Inspecting MIR

By default, `emit-mir` displays unoptimized MIR. Add `--ssa` to inspect both the original MIR and the SSA form derived from it.

From the [v0.13.0 source directory](/en/guide/getting-started/#repository-examples), inspect the [branches in a loop](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ir_stages/control_flow.ceru). Create the `target` directory first if you want to save the listing.

```sh
cerune emit-ir examples/ir_stages/control_flow.ceru
cerune emit-mir examples/ir_stages/control_flow.ceru
cerune emit-mir examples/ir_stages/control_flow.ceru -o target/control_flow.mir.txt
```

| Statement or expression in HIR | MIR instruction and destination |
| --- | --- |
| `#18 continue` | `i13 jump bb4` enters the update block marked `derived=for-update`. |
| `#23 break` | `i20 jump bb3` reaches the exit marked `derived=loop-exit`. |
| `#25 or.short_circuit.bool` | `i27 branch %15 bb14 bb13` jumps to the join block `bb14` when the left operand is true. Otherwise, `bb13` evaluates the right operand (`derived=short-circuit-rhs`). |

## Direct MIR execution

The `run-mir` command uses the MIR interpreter to follow blocks and execute instructions. Compare its output with `run`, which executes HIR, and `run-vm`, which executes bytecode.

```sh
cerune run examples/ir_stages/control_flow.ceru
cerune run-mir examples/ir_stages/control_flow.ceru
cerune run-vm examples/ir_stages/control_flow.ceru
```

All three commands print `2` followed by `4`. The loop skips the call to `accept` by short-circuiting at 0, continuing at 1 and breaking at 3. Only 2 reaches the function. The values added to the total are 1 and 3.

Use `run-mir <file> --ssa` to execute SSA directly. To apply an optimization, select a transformation with `--pass`.

## Validation and limits

The MIR validator checks references, types, terminators, initialization before reads, the order of index checks and whether arguments are owned or borrowed.

Lifetime checks have limits when several values refer to the same allocation or an array is only partially initialized. To investigate the order of retain and release operations, inspect the instructions and compare results across execution methods.

The header `Cerune MIR v0.1` identifies the format of the listing produced by `emit-mir`. To run the program, pass the original source to `run-mir`.

## Primary sources and examples

- [HIR / MIR / LIR stage design](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/ir-stages.en.md)
- [Independent MIR executor](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/mir-executor.en.md)
- [MIR input for Native](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/native-mir.en.md)
- [IR stage examples](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ir_stages/README.en.md)
- [Ownership and cleanup in owned_values.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ir_stages/owned_values.ceru)
- [CLI](/en/cli/overview/)
