---
title: SSA
description: How Cerune converts MIR to static single assignment form (SSA), passes block arguments, runs and checks SSA, applies optimizations and generates native code.
---

Cerune can convert [MIR](/en/internals/mir/) to [static single assignment form (SSA)](/en/internals/components/#ssa) for scalar values. Each definition gets a new value ID. At a join, the path taken supplies values for the destination block’s parameters.

Add `--ssa` to `emit-mir` to compare the original MIR with the resulting SSA. To apply an [optimization](/en/internals/components/#optimization), select a pass with `--pass`.

## From MIR to SSA

```text
Source → HIR → MIR ┬─ run-mir <file>
                   └─ SSA ┬─ run-mir <file> --ssa
                          ├─ emit-mir <file> --ssa
                          └─ MIR → x86-64 LIR → NativeProgram → ASM / Object
```

Cerune source can continue to use `mut` and reassignment. SSA introduces a distinct `ValueId` for each new scalar definition.

Currently, eligible locals and temporaries have types `bool`, any supported integer type, `f32`, or `f64`. **Typed slots remain** for strings, arrays, named types, and other values. This is not Memory SSA for the entire heap or SSA for individual array elements.

## Block parameters and joining values

The following is **conceptual pseudocode**, not a literal dump from the compiler. It omits instructions and origin annotations for clarity.

```text
Non-SSA MIR:
  then: total = checked_add(total, 2); jump join
  else: total = checked_add(total, 4); jump join
  join: use total

SSA:
  then: v_then = checked_add(v_seed, 2); jump join(v_then)
  else: v_else = checked_add(v_seed, 4); jump join(v_else)
  join(v_total: u8): use v_total
```

The `join` block receives the value passed along **the edge that was actually taken**. This serves a similar purpose to LLVM IR's `phi` instructions, but Cerune represents merges as block parameters with incoming edge arguments.

The same representation works for loop headers. A value ID names a **static definition**, not an instruction that can execute only once at runtime.

## Edge arguments transfer together

When a control-flow edge supplies multiple arguments, **all inputs are read before the parameters are bound together**.

```text
head(left: u8, right: u8, index: u8):
  ...
  jump head(right, left, next_index)
```

This preserves the original values when exchanging `left` and `right`. When lowering SSA back to MIR, helper blocks and temporaries implement the same parallel transfer. The transfer does not silently add heap allocations or owned-value copies.

## Inspecting and executing SSA

The [ssa_values.ceru example](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ir_stages/ssa_values.ceru) demonstrates branch merges, loops containing `continue`, and repeated value swaps.

Run the commands below from the Cerune repository root. `emit-mir` prints the original MIR followed by SSA. With `--ssa` after the file name, `run-mir` uses a dedicated executor to evaluate SSA blocks and values directly.

```sh
cerune emit-mir examples/ir_stages/ssa_values.ceru --ssa -o ssa_values.ssa.txt
cerune run examples/ir_stages/ssa_values.ceru
cerune run-mir examples/ir_stages/ssa_values.ceru
cerune run-mir examples/ir_stages/ssa_values.ceru --ssa
cerune run-vm examples/ir_stages/ssa_values.ceru
```

All four routes print these lines.

```text
14
16
20
10
```

The `emit-mir`, `run-mir`, `emit-lir`, `emit-asm`, `emit-obj` and `observe` commands accept `--ssa`. The `run` command executes HIR and `run-vm` executes bytecode.

## Converting SSA to MIR for native code generation

For native code generation, Cerune validates SSA, converts it back to ordinary MIR and lowers it to x86-64 LIR. The resulting instruction sequence can produce either assembly text or an object file.

```sh
cerune emit-asm examples/ir_stages/ssa_values.ceru --ssa --target x86_64-unknown-linux-gnu --annotate-origins -o ssa_values.s
```

Incoming edge arguments become parallel copies implemented with temporaries and helper blocks as needed. The result can be compared with the default non-SSA Native route, although SSA lowering may increase instruction count or stack use.

## Records from a single compilation

`observe` saves the original MIR, SSA, reconstructed MIR, mappings and assembly for both the default path and the path through SSA. Specify `--target` and `-o` and choose a new directory name.

```sh
cerune observe examples/ir_stages/ssa_values.ceru --ssa --target x86_64-unknown-linux-gnu -o ssa-observation
```

## Validation and limitations

The SSA validator checks duplicate definitions, dominance and use order, block-argument counts and types, slot initialization, index checks, and correspondence to original MIR.

- Unreachable MIR blocks are retained as **unconverted records** instead of being deleted. Not every stored block is therefore SSA-converted.
- Memory SSA for the heap and per-element array SSA are not implemented.
- Optimization passes such as constant folding are **not** run by SSA construction.
- Validation does not prove complete heap alias or lifetime safety, or establish general semantic equivalence for all possible conversions.
- `Cerune scalar SSA v0.1` is observation text, not a loadable executable or distribution format.

See [LIR and Native Code Generation](/en/internals/lir-native/) for Native output after SSA-to-MIR lowering.

## Constant folding

Constant folding replaces an expression with its value when all operands are constant and the calculation is safe. Compare the two listings of `exposure` in the file used for [parallel color mixing](/en/guide/compute/).

```sh
cerune emit-mir examples/compute/cells.ceru --ssa
cerune emit-mir examples/compute/cells.ceru --ssa --pass ssa-const-fold-v1
```

Instruction `mir-i4` now assigns 6 instead of multiplying 2 and 3. The source position remains the same. A multiplication that would overflow stays in the program so the failure occurs only when execution reaches it. [Folding rules and evidence](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/ssa-constant-folding.en.md)

## Loop-invariant code motion

Loop-invariant code motion moves a computation outside the loop when it produces the same value on each iteration and evaluating it earlier preserves output and failures.

In [pixels.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/experiments/timing/pixels.ceru), red and green stay constant across a row. Blue depends on the pixel position. Compare the two SSA listings for `scanline`.

```sh
cerune emit-mir experiments/timing/pixels.ceru --ssa
cerune emit-mir experiments/timing/pixels.ceru --ssa --pass ssa-licm-v1
```

Find `mir-i11`, the bitwise AND that keeps red and green. It moves from the loop body `bb2` to the entry `bb0` and still refers to `hir=#11`. Reading a clock or dividing by a variable stays inside the loop. Moving either operation could change what happens when the row has zero pixels. [Which instructions can move?](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/ssa-licm.en.md)

## Primary sources and examples

- [MIR to SSA construction and validation](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/mir-ssa.en.md)
- [HIR, MIR, and LIR stages](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/ir-stages.en.md)
- [SSA examples](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ir_stages/README.en.md)
- [ssa_values.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ir_stages/ssa_values.ceru)
- [CLI guide](/en/cli/overview/)
