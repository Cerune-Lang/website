---
title: Code generation
description: Follow a price calculation into x86-64 instructions, compare how two targets pass an argument and link an executable.
---

## How code generation works

The base charge is 2 and each item costs 3. Four items cost 14 in total. Which instructions can the CPU use to compute that price, and in what order?

**Code generation** translates an intermediate representation into instructions for a target CPU or virtual machine. During [instruction selection](https://llvm.org/docs/CodeGenerator.html), the compiler chooses instructions for each calculation. For example, it can multiply `units` by `3` and then add `2` to the product. If the language requires execution to stop on overflow, the generated code must handle that case too.

A **register** is a storage location in the CPU. The caller and the function agree on where to pass arguments and return values. This agreement is part of the **calling convention**. Different operating systems can use different conventions on the same CPU.

An **object file** holds machine code and can refer by name to functions defined in other files. The [linker](https://sourceware.org/binutils/docs/ld/Overview.html) looks up those names and adjusts addresses to produce an executable.

## Code generation in Cerune v0.13.0

Save the following example as `price.ceru`.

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

### Find the argument

Look for `cerune_fn_price_0:` in each listing. At the start of the function, the code takes the argument `units` and saves it in memory for the calculation.

| Target | Instruction that saves the argument | Object format |
| --- | --- | --- |
| Linux x86-64 | `movq %rdi, -8(%rbp)` | ELF64 |
| Windows x64 | `movq %rcx, -8(%rbp)` | COFF |

This notation puts the source on the left and the destination on the right. To pass `4`, the compiler [chooses a register](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/codegen/x86_64/abi.rs#L24-L59) according to the target. It uses `%rdi` on Linux and `%rcx` on Windows.

### Follow the multiplication

A little further down in the function, both listings contain these lines.

```text
  imulq %rcx, %rax
  jno .Lcerune_fn_0_integer_ok_3
```

The `imulq` instruction computes `4 × 3`, leaving `12` in `%rax`. The product fits in `i64`, so `jno` jumps past the code that reports overflow. Further along, the code reloads `2` and `addq %rcx, %rax` computes `2 + 12`. [Generating arithmetic instructions and overflow checks](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/codegen/x86_64/emit.rs#L1346-L1385)

### Link on Windows x64

The `build native` command [encodes the same instructions in an object file](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/codegen/x86_64/program.rs#L50-L55) and [invokes the selected Clang driver to link it](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/native_build/link.rs#L22-L52). This PowerShell example requires Clang, the MSVC build tools and the Windows SDK. Adjust the path to Clang and choose a new directory name for the output.

```powershell
cerune build native price.ceru --target x86_64-pc-windows-msvc --linker "C:/Program Files/LLVM/bin/clang.exe" -o price-build
```

The `price-build` directory contains the [object file `program.o`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/native_build/generate.rs#L53) and the executable `program.exe`. To trace instructions back to the expression that produced them, see [LIR and native code](/en/internals/lir-native/).

Next, compare the executable and a virtual machine in [Execution models](/en/how/execution/).
