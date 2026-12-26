---
title: Getting started
description: Install Cerune v0.12.0 and compare four execution routes.
---

## Choose a download

Choose the [v0.12.0 kit](https://github.com/Cerune-Lang/Cerune/releases/tag/v0.12.0) for Windows x64, Linux x64 or ARM64, or macOS on Apple Silicon. Linux requires glibc 2.34 or later. [v0.11.0](https://github.com/Cerune-Lang/Cerune/releases/tag/v0.11.0) is the last release for Intel Macs.

Download `cerune-kit-0.12.0-<target>.tar.gz` and its `.sha256` file. Follow the [installation instructions](https://github.com/Cerune-Lang/Cerune/blob/v0.12.0/docs/distribution/compiler/README.en.md) to verify the checksum, install the kit and run `doctor`. Add the installation directory to your `PATH` and check that the command below prints `cerune 0.12.0`.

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
git clone --branch v0.12.0 --depth 1 https://github.com/Cerune-Lang/Cerune.git
cd Cerune
cerune run examples/hello.ceru
```

With Rust and Cargo, the last command can also be written as `cargo run --quiet -- run examples/hello.ceru`. The repository example stores the sum in `total` before printing it. [Read the instructions](/en/internals/overview/) · [Create a project](/en/guide/projects/)
