---
title: Intermediate representations
description: Trace a value from the instruction that produces it to the instruction that uses it, then locate the original expression in the source.
---

## How it works

An **intermediate representation** (IR) describes a program in a form that a compiler can analyze and transform. An expression tree shows which operands belong to each operator. When the compiler turns the tree into a sequence of instructions and names their results, we can trace a value from the instruction that produces it to the instructions that use it. The [LLVM tutorial](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl03.html) shows how to generate instructions from an expression tree.

A compiler’s **middle end** uses representations like these to follow the flow of values and find ways to rewrite computations while preserving the program’s behavior.

## Tracing expressions and instructions in Cerune’s IR

Cerune annotates the expression tree with types and references to declarations from [semantic analysis](/en/how/meaning/). It then generates instructions from the tree. In `2 + units * 3`, the addition uses the result of the multiplication.

```cerune title="price.ceru"
fn price(units: i64) -> i64 {
    return 2 + units * 3;
}

print(price(4));
```

These commands display intermediate representations produced by Cerune v0.13.0. The byte offsets in the excerpts assume LF line endings. Imagine running `price(4)` and follow the product, `12`, through each listing.

```sh
cerune emit-ir price.ceru
cerune emit-mir price.ceru
cerune emit-mir price.ceru --ssa
```

### Expressions in HIR

`emit-ir` prints the [high-level intermediate representation (HIR)](/en/internals/components/#hir). Find the `return` in `price`.

```text
  #0 return #1 add.i64(#2 2i64, #3 mul.i64(#4 %units@0:i64, #5 3i64))
```

The left operand of `add.i64` is the base charge, `2`. The right operand is `#3 mul.i64(…)`. Here `#3` identifies the multiplication expression. In `%units@0:i64`, `units` is the parameter name, `@0` identifies its declaration and `i64` is its type. Cerune records [an identifier, type and source location for each expression](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/ir/mod.rs#L356-L363).

### Passing values between MIR instructions

In the [mid-level intermediate representation (MIR)](/en/internals/components/#mir) printed by `emit-mir`, the expression expands into several [instructions](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/mir/mod.rs#L101-L118). Look for `local %0: i64` near the start of `price`. The annotation `binding=@0 name="units"` tells us that `%0` holds the value of the parameter `units`.

```text
    i0 %1 = 2 ; hir=#2 source=0 bytes=41..42
    i1 %2 = copy %0 ; hir=#4 source=0 bytes=45..50
    i2 %3 = 3 ; hir=#5 source=0 bytes=53..54
    i3 %4 = binary.Multiply %2, %3 ; hir=#3 source=0 bytes=45..54
    i4 %5 = binary.Add %1, %4 ; hir=#1 source=0 bytes=41..54
```

The labels `i0` through `i4` identify instructions. The names `%0` through `%5` identify storage locations. When we call `price(4)`, the quantity `4` goes into `%0`. Instruction `i1` copies that value to `%2`.

Instruction `i3` multiplies the quantity `4` in `%2` by the unit price `3` in `%3` and stores the product `12` in `%4`. Instruction `i4` adds the base charge `2` in `%1` to the product in `%4` and stores the total `14` in `%5`.

Follow `hir=#3` back to the multiplication above. The range `bytes=45..54` covers `units * 3` from UTF-8 byte offset 45 up to but excluding 54, counting from zero at the start of the file.

### Definitions and uses in SSA

A **definition** gives a value a name. A **use** reads the value by that name. In [static single assignment (SSA) form](https://llvm.org/docs/LangRef.html#well-formedness), each value name has exactly one definition within its function.

With `--ssa`, the [SSA](/en/internals/components/#ssa) section follows `original-mir`, which contains the original MIR.

```text
      mir-i3 v4 = binary.Multiply v2, v3 ; hir=#3 source=0 bytes=45..54
      mir-i4 v5 = binary.Add v1, v4 ; hir=#1 source=0 bytes=41..54
```

Instruction `mir-i4` uses `v4`, defined by the multiplication in `mir-i3`. We can now identify the same multiplication in all three views by its expression number `#3`, its instruction number `i3` and the name of its result, `v4`.

Cerune represents [integers, booleans and floating-point numbers](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/mir/ssa/mod.rs#L128-L133) as SSA values. For types such as arrays it keeps [slots that identify storage locations](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/mir/ssa/mod.rs#L21-L32). Both the multiplication and the addition are still present.

Next, [Control flow and SSA](/en/how/flow/) introduces a quantity discount. Which value reaches the multiplication when the unit price depends on a branch?
