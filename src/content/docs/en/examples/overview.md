---
title: Examples
description: Examples maintained in the core Cerune repository and how to run them.
---

Executable Cerune examples are maintained in the core repository's [examples/](https://github.com/Cerune-Lang/Cerune/tree/v0.11.0/examples) directory. This site describes their purpose and how to run them without maintaining duplicate source files.

[Try the interactive gallery](/en/examples/gallery/) to grow a flower, compare motion and explore an 8K print.

## Example list

| Example | Description |
| --- | --- |
| [cells.ceru](/en/guide/compute/) | Color mixing, branches and heat transfer on the CPU and GPU |
| [hello.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/examples/hello.ceru) | Variables and integer addition; prints `42` |
| [functions.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/examples/functions.ceru) | Parameters, return values, and calls |
| [array_iteration.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/examples/array_iteration.ceru) | Array iteration |
| [floating_point.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/examples/floating_point.ceru) | Calculations using `f32` and `f64` |
| [hypot.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/examples/ffi/hypot.ceru) | Pass 3 and 4 to a registered C function and print the hypotenuse, `5`. See [library setup for Windows and Linux](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/examples/ffi/README.en.md). |
| [factorial.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/examples/recursion/factorial.ceru) | Recursive factorial prints `120` and `1` |
| [reserve_retry.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/examples/dynamic_arrays/reserve_retry.ceru) | Reserve storage and retry when an array is full |
| [field_slice.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/examples/dynamic_arrays/field_slice.ceru) | Compare sums of a borrowed array, its last two bytes and an empty slice |
| [search.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/examples/repolarium/search.ceru) | Search for NUL and match prefixes with `std:bytes` |
| [hello_cerune.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/examples/runtime_failures/hello_cerune.ceru) | [Overflow location and prior output](/en/internals/overview/) |
| [async_echo.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/examples/network/async_echo.ceru) | Receive a greeting, send four bytes and collect a partial reply on timeout. |
| [async_registered.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/examples/process_execution/async_registered.ceru) | Check the exit code and output of a registered child process by ticket. |

## Running an example

Run these commands from the Cerune repository root with the installed CLI:

```sh
cerune run examples/hello.ceru
cerune run examples/functions.ceru
```

## Guides by task

- [Values and stop reasons](/en/reference/results/)
- [I/O, TCP and SQLite](/en/reference/io/)
- [Register and run C functions](/en/reference/ffi/)
- [All examples](https://github.com/Cerune-Lang/Cerune/tree/v0.11.0/examples)
- [CLI reference](https://github.com/Cerune-Lang/Cerune/blob/master/docs/reference/cli.en.md)
- [Tint](https://tint.hokutaka.dev/)
