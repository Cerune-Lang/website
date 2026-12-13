---
title: Modules
description: Cerune imports, visibility, namespaces, file resolution, and limitations.
---

Cerune uses `import` to access types, functions, and constants defined in other `.ceru` files. Every import declares an **alias** used to qualify external names.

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
| `pub const` | Compile-time constant |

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
| `std:string` / `std:bytes` | UTF-8 conversion, byte search and prefix matching |
| `std:num` / `std:num::float` | Parse integers and floating-point numbers |
| `std:env` / `std:io` | Arguments and `read_line` input. Use files or pipes on Windows |
| `std:fs` / `std:fs::bytes` | Text and binary files · `--file-root` |
| `std:process` / `std:process::run` | Registered child processes · `--process-config` |
| `std:db` / `std:db::run` | SQLite · `--db-config` |
| `std:net::tcp` / `std:net::tcp::server` | TCP connections and listeners · `--tcp-config` |
| `std:task` / `std:process::task` / `std:net::tcp::task` | [Start, poll or cancel a transfer](/en/reference/io/). Use the same process or TCP registration. |
| `std:ffi` | Registered C functions · `--ffi-config` |

The person running the program chooses the allowed resources and operations. See the [example catalog](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/examples/README.en.md) for route support. Use [projects](/en/guide/projects/) to record dependency versions and source hashes.

## Examples and primary sources

- [modules/main.ceru](https://github.com/Cerune-Lang/Cerune/blob/master/examples/modules/main.ceru) — Imports and public types/functions
- [modules/values.ceru](https://github.com/Cerune-Lang/Cerune/blob/master/examples/modules/values.ceru) — Public definitions and private helpers
- [modules/sum_lookup.ceru](https://github.com/Cerune-Lang/Cerune/blob/master/examples/modules/sum_lookup.ceru) — Imported enums and `match`
- [modules/constant_array_lengths.ceru](https://github.com/Cerune-Lang/Cerune/blob/master/examples/modules/constant_array_lengths.ceru) — Public constants in array lengths
- [Module examples](https://github.com/Cerune-Lang/Cerune/blob/master/examples/modules/README.en.md)

This page summarizes the specification. For precise name resolution, visibility, path checks, and dependency loading behavior, consult the [language reference](https://github.com/Cerune-Lang/Cerune/blob/master/docs/reference/language.en.md) and [module design](https://github.com/Cerune-Lang/Cerune/blob/master/docs/design/modules.en.md).

## Worked examples

[Option / Result / attempt](/en/reference/results/) · [I/O / TCP / SQLite](/en/reference/io/) · [C / FFI](/en/reference/ffi/)
