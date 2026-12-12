---
title: Examples
description: Examples maintained in the core Cerune repository and how to run them.
---

Executable Cerune examples are maintained in the core repository's [examples/](https://github.com/Cerune-Lang/Cerune/tree/master/examples) directory. This site describes their purpose and how to run them without maintaining duplicate source files.

## Example list

| Example | Description |
| --- | --- |
| [hello.ceru](https://github.com/Cerune-Lang/Cerune/blob/master/examples/hello.ceru) | Variables and integer addition; prints `42` |
| [functions.ceru](https://github.com/Cerune-Lang/Cerune/blob/master/examples/functions.ceru) | Parameters, return values, and calls |
| [array_iteration.ceru](https://github.com/Cerune-Lang/Cerune/blob/master/examples/array_iteration.ceru) | Array iteration |
| [floating_point.ceru](https://github.com/Cerune-Lang/Cerune/blob/master/examples/floating_point.ceru) | Calculations using `f32` and `f64` |
| [hypot.ceru](https://github.com/Cerune-Lang/Cerune/blob/master/examples/ffi/hypot.ceru) | Pass 3 and 4 to a registered C function and print the hypotenuse, `5`. See [library setup for Windows and Linux](https://github.com/Cerune-Lang/Cerune/blob/master/examples/ffi/README.en.md). |

## Running an example

Run these commands from the Cerune repository root with the installed CLI:

```sh
cerune run examples/hello.ceru
cerune run examples/functions.ceru
```

- [All examples](https://github.com/Cerune-Lang/Cerune/tree/master/examples)
- [CLI reference](https://github.com/Cerune-Lang/Cerune/blob/master/docs/reference/cli.en.md)
- [Tint](https://tint.hokutaka.dev/)
