---
title: Types
description: Cerune primitive types, arrays, user-defined types, and typing rules.
---

Cerune is a statically typed language. Types are resolved during source validation, and numeric types are not converted implicitly.

## Primitive types

| Category | Types | Operations and rules |
| --- | --- | --- |
| Signed integers | `i8`, `i16`, `i32`, `i64` | Arithmetic, comparison, and bitwise operations. Out-of-range arithmetic stops execution |
| Unsigned integers | `u8`, `u16`, `u32`, `u64` | Nonnegative integers. Out-of-range arithmetic stops execution |
| Floating point | `f32`, `f64` | Floating-point arithmetic rounded to the type's precision |
| Boolean | `bool` | `true`, `false`, logical operations, and comparisons |
| Strings | `string` | Immutable UTF-8 strings. Output, equality comparison, and concatenation |

Use `concat` to join strings, `byte_len` for UTF-8 bytes and `scalar_count` from `std:string` for Unicode scalar values. [Strings](/en/reference/strings/)

:::note
An `i8` represents integers from −128 through 127. Generated code can use a 64-bit storage slot even for a small integer. Check the storage width on your chosen target when estimating memory use.
:::

## Arrays and user-defined types

| Category | Syntax | Operations and rules |
| --- | --- | --- |
| Fixed-length arrays | `[T; N]` | Length is part of the type. Element access, iteration, and value copying |
| Dynamic arrays | `[T]` | Runtime-determined length. Explicit copying, range copying, and iteration |
| [Tuples](/en/reference/tuples/) | `(i64, string)` | Group values by position and give their elements names |
| [Function values](/en/reference/functions/) | `fn(i64) -> bool` | Pass a function as an argument and call it with `invoke` |
| Named product types | `type` | Named fields, defaults, and whole-value updates |
| Sum types | `enum` | Variants with optional payloads and `match` branching |

`array_len` returns the outer array length as `i64` for both array kinds. If you edit an element in the copy, the original keeps its previous value.

[Dynamic arrays](/en/reference/arrays/) support appends and borrowed ranges. To change a product field, construct a new value with `..base` and reassign the binding. `Option<T>` and `Result<T, E>` are enums from [standard modules](/en/reference/modules/).

See [Arrays](/en/reference/arrays/) for array operations, [Product Types](/en/reference/product-types/) for named product definitions and updates, and [Enums and Match](/en/reference/enums-match/) for sum types and pattern matching.

## Catch a mix-up between IDs

Both a warehouse ID and a parcel ID can fit in a `u64`. To catch a mix-up when passing them to a function, give each a [named product type](/en/reference/product-types/) with a single field. Warehouse 12 is at the harbor. This example runs on the published v0.13.0 compiler.

```cerune title="ids.ceru"
type WarehouseId { value: u64 }
type ParcelId { value: u64 }

fn at_harbor(id: WarehouseId) -> bool {
    return id.value == 12u64;
}

warehouse: = WarehouseId { value: 12u64 };
parcel: = ParcelId { value: 12u64 };
print(at_harbor(warehouse));
```

```sh
cerune run ids.ceru
```

```text
true
```

Change the last line to `print(at_harbor(parcel));`. Both IDs hold the number 12, but the function expects a `WarehouseId`. The compiler points to `parcel` and reports `expects WarehouseId, found ParcelId`.

To give an existing type another name, see [type aliases in the v0.14.0 development build](/en/reference/development/#name-existing-types).

## Type annotations and numeric conversion

Use `count: i64 = 40;` to declare a typed binding. `count: infer = 40;` requests type inference for the declaration; `infer` is not a runtime-dynamic type.

Numeric types are not converted implicitly. `T(value)` and `convert<T>(value)` support **value-preserving conversions**; conversions that cannot preserve the value exactly stop execution. For explicit rounding and saturation, see [Numeric Conversions](/en/reference/numeric-conversions/).

See [Operators](/en/reference/operators/) for arithmetic, comparisons, boolean logic, bit operations, and evaluation order.

Ordinary integer arithmetic stops on overflow or division by zero. To keep the low bits, use [operations such as `wrapping_add`](/en/reference/operators/). Floating-point calculations use different precision for `f32` and `f64`.

Use `void` for a function that does not return a value.

## Numeric literal suffixes and scientific notation

A **numeric literal** is a number written directly in the source code. Store the readings from a voltmeter in millivolts and display them in volts.

```cerune title="voltage.ceru"
millivolts: = [1250u16, 2500];
volts_per_mv: f32 = 1.0e-3;
for (mv: in millivolts) {
    print(f32(mv) * volts_per_mv);
}
```

```text
1.25
2.5
```

- The `u16` at the end of `1250u16` is a **suffix**. When Cerune infers the type of an [array](/en/reference/arrays/), the first element sets the element type. Here `2500` also takes type `u16`.
- `1.0e-3` means 1.0 × 10⁻³, or 0.001. The declaration gives this number type `f32`. Before multiplying, `f32(mv)` [converts](/en/reference/numeric-conversions/) the reading to the same type.

When neither a suffix nor the surrounding expression supplies a type, integers default to `i64` and floating-point literals to `f64`. Try changing line 1 to `millivolts: = [1250, 2500u16];`. The compiler reports a mismatch because the first element is an `i64` and the second a `u16`. Write `millivolts: [u16; 2] = [1250, 2500];` to give both elements type `u16`.

[Numeric literal rules](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.en.md#numeric-literals)

## Examples

[Make a parcel label](/en/types/compounds/) and see which value Cerune points to when you mix up two IDs.

These executable programs are maintained in the core Cerune repository:

- [hello.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/hello.ceru) — Integer bindings and addition
- [floating_point.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/floating_point.ceru) — `f32` and `f64`
- [string_byte_length.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/string_byte_length.ceru) — UTF-8 byte lengths
- [array_iteration.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/array_iteration.ceru) — Fixed-length array iteration
- [product-point.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/product-point.ceru) — Named product types
- [sum_lookup.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/sum_lookup.ceru) — `enum` and `match`

## Primary sources

This page summarizes the specification; it is not normative. Consult these sources for precise ranges, conversion rules, evaluation order, and runtime failure conditions:

- [Language reference](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.en.md)
- [Feature status](https://github.com/Cerune-Lang/Cerune/blob/master/docs/design/language-roadmap.en.md)
