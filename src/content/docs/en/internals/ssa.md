---
title: SSA
description: Cerune scalar SSA construction, block arguments, execution, Native lowering, and validation.
---

Cerune can convert [MIR](/en/internals/mir/) to [static single assignment form (SSA)](/en/internals/components/#ssa) for scalar values. Each definition gets a new value ID. At a join, the path taken supplies values for the destination block’s parameters.

Add `--ssa` to `emit-mir` to compare the original MIR with the resulting SSA. To apply an [optimization](/en/internals/components/#optimization), select a pass with `--pass`.

## From MIR to SSA

```text
Cerune source → HIR → non-SSA MIR
                         ├─ run-mir (default)
                         └─ construct and validate scalar SSA
                                ├─ run-mir --ssa (direct execution)
                                ├─ emit-mir --ssa (display MIR and SSA)
                                └─ SSA → non-SSA MIR → LIR → ASM / Object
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

## Inspect and execute SSA

The [ssa_values.ceru example](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ir_stages/ssa_values.ceru) demonstrates branch merges, loops containing `continue`, and repeated value swaps.

From the Cerune repository root:

```sh
cerune emit-mir examples/ir_stages/ssa_values.ceru --ssa -o target/ssa_values.ssa.txt
cerune run examples/ir_stages/ssa_values.ceru
cerune run-mir examples/ir_stages/ssa_values.ceru
cerune run-mir examples/ir_stages/ssa_values.ceru --ssa
cerune run-vm examples/ir_stages/ssa_values.ceru
```

`emit-mir --ssa` displays both original MIR and constructed SSA. **`run-mir --ssa` executes SSA directly** using its own control-flow and value evaluator, without delegating execution to the original MIR interpreter or VM.

All execution paths should print these four lines:

```text
14
16
20
10
```

The explicit `--ssa` option is supported by `emit-mir`, `run-mir`, `emit-lir`, `emit-asm`, `emit-obj`, and `observe`. Default `run` and `run-vm` behavior is unchanged.

## Lower SSA back to MIR for Native

The Native route validates SSA, **reconstructs non-SSA MIR**, then lowers it to x86-64 LIR, assembly, and objects.

```sh
cerune emit-asm examples/ir_stages/ssa_values.ceru --ssa --target x86_64-unknown-linux-gnu --annotate-origins -o target/ssa_values.s
```

Incoming edge arguments become parallel copies implemented with temporaries and helper blocks as needed. The result can be compared with the default non-SSA Native route, although SSA lowering may increase instruction count or stack use.

## Save representations from one compilation

```sh
cerune observe examples/ir_stages/ssa_values.ceru --ssa --target x86_64-unknown-linux-gnu -o target/ssa-observation
```

`observe --ssa` separately saves original MIR, SSA, reconstructed MIR, conversion mappings, and both default and SSA-derived assembly. `--target` and `-o` are required; the output directory must **not already exist**, and its parent must be created beforehand. This command neither executes nor links the program.

## Validation and limitations

The SSA validator checks duplicate definitions, dominance and use order, block-argument counts and types, slot initialization, index checks, and correspondence to original MIR.

- Unreachable MIR blocks are retained as **unconverted records** instead of being deleted. Not every stored block is therefore SSA-converted.
- Memory SSA for the heap and per-element array SSA are not implemented.
- Optimization passes such as constant folding are **not** run by SSA construction.
- Validation does not prove complete heap alias or lifetime safety, or establish general semantic equivalence for all possible conversions.
- `Cerune scalar SSA v0.1` is observation text, not a loadable executable or distribution format.

See [LIR and Native Code Generation](/en/internals/lir-native/) for Native output after SSA-to-MIR lowering.

## Opt into constant folding

Try the [color mixing example](/en/guide/compute/) and look for the function `exposure` in the following output.

```sh
cerune emit-mir examples/compute/cells.ceru --ssa
cerune emit-mir examples/compute/cells.ceru --ssa --pass ssa-const-fold-v1
```

Instruction `mir-i4` now assigns 6 instead of multiplying 2 and 3. The source position remains the same. A multiplication that would overflow stays in the program so the failure occurs only when execution reaches it. [Folding rules and evidence](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/ssa-constant-folding.en.md)

## Compute part of a pixel once per row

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
