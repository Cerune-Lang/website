---
title: VM and Bytecode
description: Cerune bytecode instructions, the evaluation stack, function frames, array and string storage, and runtime diagnostics.
---

The [Cerune VM](/en/internals/components/#vm) executes [bytecode](/en/internals/components/#bytecode) generated from [HIR](/en/internals/ir/). Instructions push intermediate values onto a stack and pop them when needed. Use `run-vm` for the VM, `run` for the HIR interpreter and `run-mir` for the MIR interpreter.

## From HIR to VM

```text
Cerune → AST → HIR
               ├─ run / run-ir
               ├─ MIR → run-mir
               └─ Bytecode → Cerune VM → run-vm
```

The `emit-bytecode` command prints a human-readable instruction listing. The `run-vm` command compiles source to bytecode and runs it. To save a small program for later execution, use [`build vm` and `run-image vm`](/en/cli/overview/#saving-and-running-instructions). The JSON file contains VM instructions and the full source text.

## Programs and instructions

Bytecode holds the entry and function instruction sequences, type and slot information and memory limits for strings and arrays. The table uses the instruction names from the implementation.

| Instruction / element | Purpose |
| --- | --- |
| `PushInteger` / `PushString` | Place values on the evaluation stack |
| `Load` / `Store` / `Assign` | Read, initialize, or reassign a local slot |
| `Construct` / `FieldGet` | Build a value such as a named product or extract one of its fields |
| `Call` / `Return` | Invoke a function and return to the caller |
| `JumpIfFalse` / `Jump` | Select control-flow destinations for branches and loops |
| `Add` / `Divide` etc. | Perform typed arithmetic with the required checks |
| `ArrayAllocate` / `ArrayInitialize` / `ArrayRetain` etc. | Allocate, initialize, and manage owned dynamic arrays |
| `Print` / `Write` / `Flush` | Produce runtime output |
| `Halt` | End the entry instruction sequence |

For example, the listing from `emit-bytecode` shows a `Print` instruction for an `i64` as `print.i64`.

## The stack and function frames

The VM maintains a **program counter (PC)**, an **evaluation stack** for expression values and **local slots** for bindings.

Calling a function creates a frame containing its parameters and local values. Arguments go into the parameter slots and `Return` passes the result back to the caller. Slot definitions retain type and mutability information. Invalid assignments and reads before initialization are errors.

A program starts with top-level executable statements or an explicit parameterless `main`. The compiler inserts the call to an explicit `main` and the final `Halt` as synthetic instructions.

## Field access and update expressions

An [update expression](/en/reference/product-types/#expression-evaluation-order) evaluates the base value first, then evaluates the replacement expressions in source order. Save the [parcel example](/en/paradigms/objects/#value-updates-and-copies) as `style_parcel.ceru` to see how `pack` adds 50 g of packaging to a 500 g parcel.

```sh
cerune emit-bytecode style_parcel.ceru
cerune run-vm style_parcel.ceru --array-heap-limit 0
```

The expression in `pack` is `Parcel { ..parcel, grams: parcel.grams + extra }`. In v0.13.0, the instruction listing for `pack` starts with two consecutive `load 0` instructions.

```text title="pack"
0000  load 0        ; parcel
0001  load 0        ; parcel
0002  field.get %Parcel@0.%grams@1
0003  load 1        ; extra
0004  add.i64
0005  construct.from_base %Parcel@0 [%grams@1:explicit]
0006  return.value
```

| Instructions | What happens on the evaluation stack |
| --- | --- |
| `0000` | Push the base value for `..parcel`. The parcel has ID 42 and weighs 500 g. |
| `0001` to `0002` | Load the same parcel again and extract 500 from its `grams` field. The base value remains below it. |
| `0003` to `0004` | Push 50 from `extra` and add it to 500 to get 550. |
| `0005` to `0006` | Build and return a parcel that keeps ID 42 from the base and weighs 550 g. |

The `run-vm` command prints `(42, 500, false)` followed by `(42, 550, true)`. The original weight stays intact. Only the packed parcel exceeds 500 g. The program uses no dynamic arrays, so it runs with a zero-byte array limit.

**v0.14.0 development build**  The [VM](https://github.com/Cerune-Lang/Cerune/blob/0be012d568488021551c621a399e43f9e74e9f8b/src/vm/aggregate.rs) can share the fields of a value across reads. When an update needs to preserve the original, the VM copies the fields for the new value. A [benchmark that reads a shipping manifest 1,600 times](https://github.com/Cerune-Lang/Cerune/blob/0be012d568488021551c621a399e43f9e74e9f8b/experiments/timing/calls.en.md#reading-and-updating-records) shows how sharing affects the number of allocations during execution.

## Branches and short-circuit evaluation

When the left operand of `||` is true, the VM skips the instructions for the right operand. From the [v0.13.0 source directory](/en/guide/getting-started/#repository-examples), inspect the [condition in a loop](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ir_stages/control_flow.ceru), `i == 0 || accept(i)`.

```sh
cerune emit-bytecode examples/ir_stages/control_flow.ceru
cerune run-vm examples/ir_stages/control_flow.ceru
cerune run examples/ir_stages/control_flow.ceru
cerune run-mir examples/ir_stages/control_flow.ceru
```

In the entry sequence from the first command, `0021 jump-if-false 0024` tests the left operand. If it is true, `0023 jump 0026` skips the call. If it is false, the VM loads the argument at `0024` and calls `accept` at `0025 call 0 1`.

The next three commands each print `2` from `accept(2)`, followed by the final total of `4`.

```text
2
4
```

To save and run the same example, specify `--include-sources` and give `-o` a new file name. The `run-image vm` command prints the same two lines.

```sh
cerune build vm examples/ir_stages/control_flow.ceru --include-sources -o loop.vm.json
cerune run-image vm loop.vm.json
```

## Arrays, strings, and memory limits

The VM follows bytecode instructions to allocate, retain and release storage for arrays and strings. When you copy an array by value, the copy retains its original elements even if the source array changes.

The `--array-heap-limit <bytes>` option limits storage for live dynamic array elements. The `--string-heap-limit <bytes>` option limits storage for live dynamic string data. Each defaults to 64 MiB and can be set independently.

## Runtime failures and source positions

The VM reports division by zero, integer overflow, invalid array indices and storage limits being exceeded. It also reports inconsistent bytecode operations such as stack underflow or reads from uninitialized slots.

Each instruction retains its originating HIR `NodeId` and source `Span` or a marker identifying a compiler-generated instruction. The default diagnostic can report the instruction index and source location. The `runtime-v1` format provides a failure code, node ID and source byte range.

```sh
cerune run-vm examples/runtime_failures/call_sequence.ceru --diagnostic-format runtime-v1
```

After `divide(2)`, short-circuit evaluation of `false && ...` skips the next call. The final `divide(0)` stops execution. The program retains its earlier output. The `division-by-zero` diagnostic points to `10 / value` inside the function. The default diagnostic identifies instruction `0006` in function 0.

## Calling functions from Rust

With the [Rust embedding API](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/vm-embedding.en.md), pass an `Arc<BytecodeProgram>` and a function name to `resolve_function`. Use `invoke_function` to call the selected function repeatedly and collect its return value and output.

In v0.13.0, `HostValue` supports `bool`, signed and unsigned 8-, 16-, 32- and 64-bit integers, `f32` and `f64`. Match each argument to its declared type. For example, pass `HostValue::I64(2)` to an `i64` parameter. If the return type is `void`, `return_value()` yields `None`.

## Primary sources and examples

- [Compiler architecture](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/architecture.en.md)
- [Bytecode implementation](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/bytecode.rs)
- [VM implementation](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/vm.rs)
- [control_flow.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ir_stages/control_flow.ceru)
- [call_sequence.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/runtime_failures/call_sequence.ceru)
- [CLI](/en/cli/overview/)
