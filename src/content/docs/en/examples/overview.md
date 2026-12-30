---
title: Examples
description: Examples maintained in the core Cerune repository and how to run them.
---

[Download the v0.13.0 source](/en/guide/getting-started/#repository-examples) and run the commands below from the repository root. The table links to programs in [examples/](https://github.com/Cerune-Lang/Cerune/tree/v0.13.0/examples).

[Three ways to search stock](/en/examples/recipes/) compares a loop, recursion and a closure on the same shelves. Save each example as a single file to run it.

[Try the interactive gallery](/en/examples/gallery/) to grow a flower, compare motion and explore an 8K print.

## Example list

| Example | Description |
| --- | --- |
| [cells.ceru](/en/guide/compute/) | Color mixing, branches and heat transfer on the CPU and GPU |
| [hello.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/hello.ceru) | Variables and integer addition; prints `42` |
| [matching_rows.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/matching_rows.ceru) | Find timetable rows containing `港`. Their zero-based indices are `[1, 3, 4]` |
| [packet_fields.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/packet_fields.ceru) | [Handle a short header and a partial UTF-8 character](/en/reference/results/) |
| [packet_counter.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/packet_counter.ceru) | [Save a program and check a copied packet’s sequence number](/en/cli/overview/#saving-and-running-instructions) |
| [thresholds.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/thresholds.ceru) | [Count readings above two thresholds using closures](/en/reference/functions/) |
| [sample_window.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/sample_window.ceru) | Search and sum a borrowed range with `--array-heap-limit 0` |
| [functions.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/functions.ceru) | Parameters, return values, and calls |
| [array_iteration.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/array_iteration.ceru) | Array iteration |
| [floating_point.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/floating_point.ceru) | Calculations using `f32` and `f64` |
| [hypot.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ffi/hypot.ceru) | Pass 3 and 4 to a registered C function and print the hypotenuse, `5`. See [library setup for Windows and Linux](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ffi/README.en.md). |
| [factorial.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/recursion/factorial.ceru) | Recursive factorial prints `120` and `1` |
| [reserve_retry.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/dynamic_arrays/reserve_retry.ceru) | Reserve storage and retry when an array is full |
| [field_slice.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/dynamic_arrays/field_slice.ceru) | Compare sums of a borrowed array, its last two bytes and an empty slice |
| [search.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/repolarium/search.ceru) | Search for NUL and match prefixes with `std:bytes` |
| [hello_cerune.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/runtime_failures/hello_cerune.ceru) | [Overflow location and prior output](/en/internals/overview/) |
| [async_echo.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/network/async_echo.ceru) | Receive a greeting, send four bytes and collect a partial reply on timeout. |
| [async_registered.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/process_execution/async_registered.ceru) | Check the exit code and output of a registered child process by ticket. |

## Running an example

```sh
cerune run examples/hello.ceru
cerune run examples/functions.ceru
cerune run examples/sample_window.ceru --array-heap-limit 0
```

## Development examples

The [v0.14.0 development examples](/en/examples/preview/) switch between braces and indentation and add weights with `map` and `fold`. You can also compare `move_right(start, 5)` and `start.move_right(5)` on the same point.

## Guides by task

- [Values and stop reasons](/en/reference/results/)
- [I/O, TCP and SQLite](/en/reference/io/)
- [Register and run C functions](/en/reference/ffi/)
- [All examples](https://github.com/Cerune-Lang/Cerune/tree/v0.13.0/examples)
- [CLI reference](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/cli.en.md)
- [Run Cerune in the browser with Tint*](https://tint.hokutaka.dev/)
