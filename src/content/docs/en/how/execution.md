---
title: Execution models
description: Run a price calculation using intermediate representations, a virtual machine and native code. Follow the values as the calculation proceeds.
---

## How execution works

When `price(4)` returns `14`, what carries out the multiplication and addition, and in what order?

An **interpreter** is a program that reads expressions or instructions and performs the operations they describe. For example, it can evaluate the two sides of an addition and then add the values.

A **virtual machine (VM)** defines instructions and rules for working with values. Instructions encoded for a VM are often called **bytecode**. [CPython](https://docs.python.org/3/glossary.html#term-bytecode), for example, compiles source code to bytecode and uses an interpreter to execute those instructions.

**Native code** consists of machine instructions for a particular CPU. A compiler can generate it ahead of time or translate parts of a running program as needed. The latter is called just-in-time (JIT) compilation. For example, [V8’s Sparkplug compiler](https://v8.dev/blog/sparkplug) translates JavaScript bytecode into machine code.

## Execution in Cerune v0.13.0

Save the following code as `price.ceru` and try the [released compiler](/en/guide/getting-started/).

```cerune title="price.ceru"
fn price(units: i64) -> i64 {
    return 2 + units * 3;
}

print(price(4));
```

Each command prints one line containing `14`.

```sh
cerune run price.ceru
cerune run-mir price.ceru
cerune run-mir price.ceru --ssa
cerune run-vm price.ceru
```

All four commands start with the same intermediate representation (HIR) after type checking and name resolution. The command line [selects how to execute the program](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/main.rs#L592-L676).

| Command | What runs |
| --- | --- |
| `run` | The [HIR interpreter](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/ir_executor.rs#L1158-L1162) evaluates expressions using the values of their operands. |
| `run-mir` | The [MIR interpreter](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/mir_executor.rs#L244-L249) executes instructions that make the order of operations explicit. |
| `run-mir … --ssa` | The [SSA interpreter](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/ssa_executor.rs#L157-L161) executes a form of MIR in which each computed value gets its own name. |
| `run-vm` | Cerune [generates bytecode](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/bytecode.rs#L1383-L1391) from HIR and runs it on the [VM](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/vm.rs#L2218-L2228). |

### Where does the VM keep 2 during multiplication?

Use `emit-bytecode` to display the instructions. Here is the part for `price`.

```sh
cerune emit-bytecode price.ceru
```

```text
.function 0 price(0:units:i64) -> i64
.slot 0 units i64
0000  push.i64 2
0001  load 0        ; units
0002  push.i64 3
0003  mul.i64
0004  add.i64
0005  return.value
.end
```

The argument `4` goes into slot 0, the storage location for `units`. The VM puts intermediate values on a **stack**. The table shows the top of the stack on the right.

| After instruction | Stack | What happened |
| --- | --- | --- |
| `0002` | `[2, 4, 3]` | Push the base charge 2, load 4 from slot 0, then push the unit price 3. |
| `0003` | `[2, 12]` | Pop the top two values, multiply and push the product. The 2 stays on the stack. |
| `0004` | `[14]` | Pop 12 and 2, add them and push the sum. |

The `return.value` instruction returns 14 to the caller, where `print` displays it. [Step through the stack](/en/guide/bytecode/) · [Function calls in the VM](/en/internals/vm/)

### Check the same result in native code

If you linked the Windows x64 executable in [Code generation](/en/how/code-generation/), run it in PowerShell from the same directory.

```powershell
.\price-build\program.exe
```

The operating system loads the executable and the CPU runs the machine instructions for `price`. The result is again `14`.

Next, use [execution traces](/en/how/observation/) to locate the call and the return in the source.
