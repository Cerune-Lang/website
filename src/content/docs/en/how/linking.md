---
title: Object files and linking
description: Follow calls to a price function and an external output function to see how the linker finds their definitions.
---

## How it works

Encoding the instructions chosen during [code generation](/en/how/code-generation/) as bytes gives us machine code. An [object file](/en/internals/components/#object) can hold machine code, data and names for functions and other items. These names are called **symbols**.

Suppose you write `price` yourself and use a library function to write the result to the terminal. When the compiler emits the call, the final address of the library function is still unknown. A **relocation** records which part of the instruction needs to be adjusted and which symbol to use.

The [linker](https://sourceware.org/binutils/docs/ld/Overview.html) looks up definitions in object files and libraries and adjusts the calls as it builds an executable. With shared libraries, the operating system’s loader may resolve function addresses at run time.

## Object files in Cerune v0.13.0

Save this example as `price.ceru`. Cerune uses ELF64 object files for Linux on x86-64 and COFF for Windows x64. You can inspect the instructions for Windows x64 with just the [released compiler](/en/guide/getting-started/).

```cerune title="price.ceru"
fn price(units: i64) -> i64 {
    return 2 + units * 3;
}

print(price(4));
```

```sh
cerune emit-asm price.ceru --target x86_64-pc-windows-msvc
```

### Function definitions and external references

Search the listing for `callq`. The name to its right identifies the function being called. Look for other occurrences of the same name.

| Call instruction | Elsewhere in the listing | Meaning |
| --- | --- | --- |
| `callq cerune_fn_price_0` | `cerune_fn_price_0:` | The instructions for `price` start at this label. |
| `callq _write` | `.extern _write` | The output function `_write` is defined elsewhere. |

To display an integer, `print` first calls `cerune_output_i64`. Look under `cerune_output_write:` in the output routines to find the call to `_write`.

### Linking on Windows x64

The `build native` command [encodes the same instructions in an object file](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/codegen/x86_64/program.rs#L50-L55) and [invokes the selected Clang driver to link it](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/native_build/link.rs#L22-L52). This optional step is for Windows x64 with Clang, the MSVC build tools and the Windows SDK installed. In the PowerShell command below, adjust the path to Clang and choose a new directory name for the output.

```powershell
cerune build native price.ceru --target x86_64-pc-windows-msvc --linker "C:/Program Files/LLVM/bin/clang.exe" -o price-build
```

After a successful build, the `price-build` directory contains the [object file `program.o`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/native_build/generate.rs#L53) and the executable `program.exe`.

Next, follow the calculation on a virtual machine in [Execution models](/en/how/execution/). If you built the executable, you can compare its result too.
