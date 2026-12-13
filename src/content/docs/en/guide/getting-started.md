---
title: Getting started
description: Install Cerune v0.10.0 and compare four execution routes.
---

## Choose a download

Choose the [v0.10.0 download](https://github.com/Cerune-Lang/Cerune/releases/tag/v0.10.0) for Windows x64, Linux x64 or ARM64, or macOS Intel or Apple Silicon. Follow the [installation instructions](https://github.com/Cerune-Lang/Cerune/blob/v0.10.0/docs/distribution/compiler/README.en.md). Check for glibc 2.34 or later on Linux.

```sh
cerune --version
```

## Create a file

Save these three lines as `hello.ceru`.

```cerune
count: i64 = 40;
additional: i64 = 2;
print(count + additional);
```

Check the file and run it four ways from the same directory.

```sh
cerune check hello.ceru
cerune run hello.ceru
cerune run-mir hello.ceru
cerune run-mir hello.ceru --ssa
cerune run-vm hello.ceru
```

`check` validates syntax and types. The next four commands run HIR, MIR, SSA and the VM in order. Each prints `42`. Run `cerune emit-ir hello.ceru` to see the typed addition, `add.i64`.

## Use the repository examples

Paths beginning with `examples/` on this site are relative to the checkout below.

```sh
git clone --branch v0.10.0 --depth 1 https://github.com/Cerune-Lang/Cerune.git
cd Cerune
cerune run examples/hello.ceru
```

With Rust and Cargo, the last command can also be written as `cargo run --quiet -- run examples/hello.ceru`. The repository example stores the sum in `total` before printing it. [Read the instructions](/en/internals/overview/) · [Create a project](/en/guide/projects/)
