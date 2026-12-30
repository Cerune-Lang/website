---
title: Modules
description: Cerune imports, visibility, namespaces, file resolution, and limitations.
---

Use `import` to [load a module](/en/internals/components/#modules) and use the types, functions and constants it exports. The alias after `as` lets you call functions with the same name from different modules.

## Imports and namespaces

Write `import "relative/path.ceru" as alias;` before definitions and executable statements.

Save the next two blocks as `main.ceru` and `values.ceru` in the same directory. Running `cerune run main.ceru` there prints `7`.

```cerune
// main.ceru
import "values.ceru" as values;

item: values::Reading = values::reading(7);
print(item.amount);
```

Mark definitions that other files can use with `pub`:

```cerune
// values.ceru
pub type Reading { amount: u64, }

pub fn reading(amount: u64) -> Reading {
    return Reading { amount: amount };
}
```

`values::Reading` names a type and `values::reading` a function. An ordinary import alias is local to its file. With `pub import "values.ceru" as values;` a caller importing that file as `api` can refer to the same type as `api::values::Reading`.

## Visibility (pub)

Definitions are private to their file by default.

| Syntax | Public definition |
| --- | --- |
| `pub fn` | Function |
| `pub type` | Named product type and all its fields |
| `pub enum` | Sum type with all its variants and fields |
| `pub const` | [Compile-time constant](/en/reference/constants/) |
| `pub const fn` | A function you can call in a constant initializer |

A public function can call private helpers in the same file. Importers cannot call those helpers directly.

Public function parameters and return types, and public type fields, cannot expose a private type. Per-field visibility is not supported.

Use `alias::Enum::Variant` for imported enum variants and `alias::COUNT` for exported array-length constants. See [Enums and Match](/en/reference/enums-match/) for variants and pattern matching.

## Paths and loading rules

- A relative import resolves against the **directory containing the importing file**.
- Use forward slashes (`/`) and a `.ceru` extension. Parent-directory references using `..` are supported.
- Absolute paths, drive prefixes, and backslashes are rejected.
- Cyclic imports, duplicate aliases, and alias/name collisions produce compilation errors.

Cerune does not search the process working directory or environment paths to resolve missing imports.

## Imported files do not execute initialization

**Importing a file does not run initialization code.** Imported files may contain imports and type, function, and constant definitions at the top level.

Top-level variable bindings and executable statements such as `print` are not allowed in dependencies. Put initialization inside a function and call it explicitly from the entry file.

An imported `main` function does not execute automatically. The entry file uses either top-level executable statements or a parameterless `fn main() -> void`.

## Bundled standard modules

The compiler supplies modules starting with `std:`. Use `emit-sources` to inspect their source alongside your files.

```cerune
import "std:bytes" as scan;
data: [u8] = array_copy([65u8, 0u8, 66u8]);
needle: [u8] = array_copy([0u8]);
print(scan::find(borrow data, borrow needle));
```

The NUL byte is at index 1. `find` returns the position as `Option<i64>`. An empty needle matches at index 0.

| Modules | Use and launch settings |
| --- | --- |
| `std:draw` / `std:draw::space` / `std:draw::batch` / `std:gui` / `std:gui::drag` | [Drawing, projection, command batches and events](/en/examples/gallery/) |
| `std:option` / `std:result` / `std:runtime` | Optional values, results and stop reasons for expressions supported by `attempt` |
| `std:string` / `std:bytes` | UTF-8 conversion, byte search, [integer reads and string slices](/en/reference/results/) |
| `std:string::split` / `std:string::order` | [Split at the first separator](/en/reference/tuples/) or [compare UTF-8 bytes](/en/reference/strings/) |
| `std:num` / `std:num::float` / `std:num::format` | [Parse and format integers](/en/reference/strings/) or read floating-point numbers |
| `std:collections` / `std:math` | [Search and sum a borrowed range](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/sample_window.ceru) |
| `std:collections::search` / `std:collections::select` | Return the index of the [first match](/en/examples/recipes/) or [all matching rows](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/matching_rows.ceru) |
| `std:collections::sort` / `std:collections::ordered` | [Sort indices](/en/reference/strings/) or [find the range of equal values in a sorted array](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ordered_lookup.ceru) |
| `std:collections::fifo` | [Use an array as a queue](/en/reference/arrays/) |
| `std:random` | [Repeat a sequence from the same seed](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/arguments/seed.ceru) |
| `std:path` | [Get the file name and extension from a string](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/path_record.ceru) |
| `std:test` | [Check values and floating-point tolerances](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/checks.ceru) |
| `std:time` | Measure elapsed time with `monotonic_ns` or [replay readings in tests](/en/guide/projects/) |
| `std:env` / `std:io` | Arguments and `read_line` input. Use files or pipes on Windows |
| `std:fs` / `std:fs::bytes` | Text and binary files · `--file-root` |
| `std:process` / `std:process::run` | Registered child processes · `--process-config` |
| `std:db` / `std:db::run` | SQLite · `--db-config` |
| `std:net::tcp` / `std:net::tcp::server` | TCP connections and listeners · `--tcp-config` |
| `std:net::tcp` / `std:net::https` | [TCP over TLS and HTTPS GET](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/secure-clients.en.md) require a source build with `--features tls` and a registered server in `--tcp-config` |
| `std:task` / `std:process::task` / `std:net::tcp::task` | [Start, poll or cancel a transfer](/en/reference/io/). Use the same process or TCP registration. |
| `std:ffi` | Registered C functions · `--ffi-config` |

The person running the program chooses the allowed resources and operations. See the [example catalog](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/README.en.md) for route support. Use [projects](/en/guide/projects/) to record dependency versions and source hashes.

The v0.14.0 development build adds `std:string::scalars`. [Find a symbol in a shop name](/en/reference/development/#find-the-moon-in-a-shop-name) with `next` and count the scalar values with `fold`.

## Examples and primary sources

- [modules/main.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/main.ceru) — Imports and public types/functions
- [modules/values.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/values.ceru) — Public definitions and private helpers
- [modules/sum_lookup.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/sum_lookup.ceru) — Imported enums and `match`
- [modules/constant_array_lengths.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/constant_array_lengths.ceru) — Public constants in array lengths
- [Module examples](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/README.en.md)

This page summarizes the specification. For precise name resolution, visibility, path checks, and dependency loading behavior, consult the [language reference](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.en.md) and [module design](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/modules.en.md).

## Worked examples

[Option / Result / attempt](/en/reference/results/) · [I/O / TCP / SQLite](/en/reference/io/) · [C / FFI](/en/reference/ffi/)
