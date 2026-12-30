---
title: Modules
description: How Cerune loads files as modules, resolves aliases, controls access to types, functions and constants, and runs initialization code.
---

A **module** groups related types, functions and constants and controls which definitions other files can use. In Cerune, [`import` loads a module](/en/internals/components/#modules) from a file or the standard library. The name after `as` gives it a local alias.

## Imports and namespaces

Write `import "relative/path.ceru" as alias;` before definitions and executable statements. A reference of the form `alias::name` selects the definition from that module. This lets you use functions with the same name from different modules.

## Visibility (pub)

Definitions are private to their file by default.

| Syntax | Public definition |
| --- | --- |
| `pub fn` | Function |
| `pub type` | Named product type and all its fields |
| `pub enum` | Sum type with all its variants and fields |
| `pub const` | [Compile-time constant](/en/reference/constants/) |
| `pub const fn` | A function you can call in a constant initializer |

Public function parameters, return values and fields of public types must use types accessible to callers. Helper functions and the types they use internally can stay private.

## Paths and loading rules

- A relative import resolves against the directory containing the importing file. For a symbolic link, Cerune uses the directory of the resolved file.
- Use forward slashes (`/`), a `.ceru` extension and `..` for a parent directory. Absolute paths, drive prefixes and backslashes produce errors.
- Cerune loads dependencies depth first in import order. It diagnoses cycles, duplicate aliases and name collisions at compile time.

## Entry points and initialization

Imported files allow imports and definitions of types, functions and constants at the top level. Put initialization in a function and call it from the entry file when needed. Execution begins with top-level statements in the entry file or a parameterless `fn main() -> void`. [Applications registered in a project](/en/guide/projects/) use the latter.

## References to public types and functions

Save these two files in the same directory. The module `values.ceru` exports the type `Reading` and the function `reading`.

```cerune
// values.ceru
pub type Reading { amount: u64, }

pub fn reading(amount: u64) -> Reading {
    return Reading { amount: amount };
}
```

The entry file `main.ceru` uses `values::Reading` and `values::reading`. Running `cerune run main.ceru` prints `7`.

```cerune
// main.ceru
import "values.ceru" as values;

item: values::Reading = values::reading(7);
print(item.amount);
```

To export an alias, write `pub import "values.ceru" as values;`. A caller that imports the file containing this declaration as `api` can refer to the same type as `api::values::Reading`. Use [`alias::Enum::Variant`](/en/reference/enums-match/) for imported enum variants and `alias::COUNT` for exported array-length constants.

## Bundled standard modules

The compiler supplies modules starting with `std:`. Look up functions and types by purpose in the [standard module index](/en/reference/standard-library/). Use `cerune emit-sources <file>` to inspect their source alongside your files.

```cerune
import "std:bytes" as scan;
data: [u8] = array_copy([65u8, 0u8, 66u8]);
needle: [u8] = array_copy([0u8]);
print(scan::find(borrow data, borrow needle));
```

The NUL byte is at index 1. `find` returns the position as `Option<i64>`. An empty needle matches at index 0.

### Modules that access external resources

The person running a program chooses the resources and allowed operations at launch.

| Operation | Launch option |
| --- | --- |
| [File access](/en/reference/io/) | `--file-root` |
| Subprocess execution | `--process-config` |
| SQLite access | `--db-config` |
| TCP connections | `--tcp-config` |
| [Calls to C functions](/en/reference/ffi/) | `--ffi-config` |

[TLS connections and HTTPS GET](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/secure-clients.en.md) require a source build with `--features tls` and a destination registered in `--tcp-config`. A [project](/en/guide/projects/) can record dependency versions and source hashes.

## Examples and primary sources

- [modules/main.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/main.ceru) — Imports and public types/functions
- [modules/values.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/values.ceru) — Public definitions and private helpers
- [modules/sum_lookup.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/sum_lookup.ceru) — Imported enums and `match`
- [modules/constant_array_lengths.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/constant_array_lengths.ceru) — Public constants in array lengths
- [Module examples](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/modules/README.en.md)

This page summarizes the specification. For precise name resolution, visibility, path checks, and dependency loading behavior, consult the [language reference](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.en.md) and [module design](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/modules.en.md).
