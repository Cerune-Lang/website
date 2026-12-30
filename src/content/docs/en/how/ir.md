---
title: Intermediate representations
description: Compare a tree of expressions with a list of instructions and trace a multiplication back to its source.
---

## The general idea

When reading `units * 3`, it helps to see the surrounding expression. When executing it, it helps to know which values to read and where to send the result.

An **intermediate representation** (IR) is a form of a program that a compiler can analyze or transform. One compiler can use several forms for different tasks. For example, the [LLVM tutorial](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl03.html) walks from a tree of expressions to LLVM IR instructions.

## Find the same multiplication in three Cerune views

```cerune title="price.ceru"
fn price(units: i64) -> i64 {
    return 2 + units * 3;
}

print(price(4));
```

These commands display intermediate representations produced by Cerune v0.13.0. You will see `14` when you execute the program with a command such as `run`. The excerpts below assume LF line endings.

```sh
cerune emit-ir price.ceru
cerune emit-mir price.ceru
cerune emit-mir price.ceru --ssa
```

### 1. Locate the expression

`emit-ir` prints the high-level intermediate representation (HIR).

```text
  #0 return #1 add.i64(#2 2i64, #3 mul.i64(#4 %units@0:i64, #5 3i64))
```

The right argument to `add.i64` is `#3 mul.i64(…)`. This compilation assigns the multiplication the identifier `#3`. The suffix `i64` tells us the type of the operation.

### 2. Follow the result

`emit-mir` groups instructions into blocks, showing their order within each block and how control passes between blocks. Find these two lines in `price`.

```text
    i3 %4 = binary.Multiply %2, %3 ; hir=#3 source=0 bytes=45..54
    i4 %5 = binary.Add %1, %4 ; hir=#1 source=0 bytes=41..54
```

Instruction `i3` puts the product in temporary `%4`. Instruction `i4` reads it for the addition. Follow `hir=#3` back to the expression above. The range `45..54` covers `units * 3` from UTF-8 byte offset 45 up to but excluding 54, counting from zero at the start of the file.

### 3. Identify the instruction that defined a value

With `--ssa`, the `ssa` section follows the original `original-mir`. In [static single assignment (SSA) form](https://llvm.org/docs/LangRef.html#well-formedness), a value name leads to one definition.

```text
      mir-i3 v4 = binary.Multiply v2, v3 ; hir=#3 source=0 bytes=45..54
      mir-i4 v5 = binary.Add v1, v4 ; hir=#1 source=0 bytes=41..54
```

Follow the addition's `v4` back to the multiplication above it. Cerune converts eligible values to this form and keeps slots for variables that still need a storage location. Both arithmetic operations remain at this stage.

Read the definitions of [HIR statements](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/ir/mod.rs#L234), [MIR instructions](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/mir/mod.rs#L108) and [SSA values](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/mir/ssa/mod.rs#L21). In [Optimization](/en/how/optimization/), try an example where the compiler can eliminate a calculation.
