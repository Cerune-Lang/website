---
title: Code generation
description: Follow a price calculation into x86-64 instructions, compare how two targets pass an argument and see how the generated code checks for overflow.
---

## How it works

The base charge is 2 and each item costs 3. Four items cost 14 in total. How can a CPU evaluate the expression `2 + units * 3` from [Optimization](/en/how/optimization/)?

The **back end** is the part of a compiler that translates an intermediate representation into code for a target CPU or virtual machine. This translation is called [code generation](/en/internals/components/#codegen).

During [instruction selection](https://llvm.org/docs/CodeGenerator.html), the compiler chooses instructions for each calculation. For example, it can use a multiply instruction for `units * 3` and an add instruction to add `2` to the product. If the language requires execution to stop on integer overflow, the generated code must handle that case too.

A **register** is a storage location in the CPU. The caller and the function agree on where to pass arguments and return values. This agreement is part of the **calling convention**. Different operating systems can use different conventions on the same CPU.

## Code generation in Cerune v0.13.0

Save the original price calculation as `price.ceru`.

```cerune title="price.ceru"
fn price(units: i64) -> i64 {
    return 2 + units * 3;
}

print(price(4));
```

The [released compiler](/en/guide/getting-started/) alone can display assembly for both Linux and Windows on x86-64. Assembly represents CPU instructions with human-readable names.

```sh
cerune emit-asm price.ceru --target x86_64-unknown-linux-gnu
cerune emit-asm price.ceru --target x86_64-pc-windows-msvc
```

### Arguments and registers

Look for `cerune_fn_price_0:` in each listing. At the start of the function, the code takes the argument `units` and saves it in memory for the calculation.

| Target | Instruction that saves the argument |
| --- | --- |
| Linux x86-64 | `movq %rdi, -8(%rbp)` |
| Windows x64 | `movq %rcx, -8(%rbp)` |

This notation puts the source on the left and the destination on the right. To pass `4`, the compiler [chooses a register](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/codegen/x86_64/abi.rs#L24-L59) according to the target. It uses `%rdi` on Linux and `%rcx` on Windows.

A few lines later, `movabsq $2, %rax` loads the base charge of `2` into `%rax`, and `movq %rax, -16(%rbp)` saves it in memory. Here `-16(%rbp)` means 16 bytes below the address in `%rbp`.

### Arithmetic instructions and overflow checks

Both listings store the quantity `4` at `-24(%rbp)` and the unit price `3` at `-32(%rbp)`. Compare the next few instructions.

```text
  movq -32(%rbp), %rax
  movq %rax, %rcx
  movq -24(%rbp), %rax
  imulq %rcx, %rax
  jno .Lcerune_fn_0_integer_ok_3
```

The first two instructions load the unit price `3` into `%rax` and move it to `%rcx`. On Windows, the function reuses `%rcx`, the register that originally held the quantity. The third instruction reloads the quantity `4` into `%rax`.

The `imulq` instruction computes `4 × 3`, leaving `12` in `%rax`. The product fits in `i64`, so `jno` jumps past the code that reports overflow.

The code then moves the product `12` into `%rcx` and reloads `2` into `%rax`. The instruction `addq %rcx, %rax` computes `2 + 12`, followed by another [overflow check](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/codegen/x86_64/emit.rs#L1346-L1385). The caller receives the return value `14` in `%rax`.

To trace instructions back to the expression that produced them, see [LIR and native code](/en/internals/lir-native/).

Next, follow the calls to `price` and the function used for output in [Object files and linking](/en/how/linking/).
