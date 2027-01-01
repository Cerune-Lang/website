---
title: Types
description: Cerune notation for primitive types, arrays, product types, sum types and function types, with rules for inference and numeric conversions.
---

A type determines which values an expression can have and which operations apply to those values. Cerune determines expression types before execution. [Type inference and checking](/en/types/overview/) explains how annotations and surrounding expressions supply type information.

## Primitive types

| Category | Types | Operations and rules |
| --- | --- | --- |
| Signed integers | `i8`, `i16`, `i32`, `i64` | Arithmetic, comparisons and bit operations. Ordinary arithmetic stops on overflow. |
| Unsigned integers | `u8`, `u16`, `u32`, `u64` | Nonnegative integers. Ordinary arithmetic stops on overflow. |
| Floating point | `f32`, `f64` | Floating-point arithmetic rounded to the type's precision |
| Boolean | `bool` | `true`, `false`, logical operations, and comparisons |
| Strings | `string` | Immutable UTF-8 strings. Output, equality comparison, and concatenation |

Use `concat` to join strings, `byte_len` for UTF-8 bytes and `scalar_count` from `std:string` for Unicode scalar values. [Strings](/en/reference/strings/)

:::note
An `i8` represents integers from −128 through 127. Generated code can use a 64-bit storage slot even for a small integer. Check the storage width on your chosen target when estimating memory use.
:::

## Arrays, compound types and function types

| Category | Syntax | What the type tells you |
| --- | --- | --- |
| [Fixed-size array](/en/reference/arrays/) | `[T; N]` | Element type `T` and positive length `N`. Different lengths give different types. |
| Dynamic array | `[T]` | Elements have type `T`. The length is known at runtime and can be zero. |
| [Tuple](/en/reference/tuples/) | `(i64, string)` | The number, order and types of the elements. A one-element tuple uses a trailing comma, as in `(i64,)`. |
| [Named product type](/en/reference/product-types/) | `type Point { x: i64, y: i64 }` | Each value has all the declared fields. An update expression can reuse fields from `..base`. |
| [Sum type](/en/reference/enums-match/) | `enum State { Waiting, Ready }` | Each value holds one variant. Variants can carry values that `match` extracts. |
| [Function type](/en/types/functions/) | `fn(i64) -> bool` | The parameter and return types. You can pass named functions or closures and call them with `invoke`. |

For both kinds of arrays, `array_len` returns the outermost element count as an `i64`. After an array copy, changing an element in one copy leaves the other intact.

A `borrow` parameter lets a function read [all or part of an array](/en/types/ownership/) for the duration of the call. The v0.14.0 development build also supports [borrowing a named product](/en/reference/product-types/#borrowing-a-named-product).

[Generics](/en/reference/generics/) let product types, sum types and functions take type arguments. The standard [`Option<T>` and `Result<T, E>`](/en/reference/results/) enums use them for values and errors. Functions can also take array length parameters. Use `-> void` for a function that returns no value.

## Named types and type identity

Each named product type declaration introduces a distinct type. Even when two types have identical fields, the argument to a function must have the type in its signature. To give an existing type another name, use a [type alias in the development version](/en/reference/development/#type-aliases-and-type-arguments).

For example, define separate types for warehouse IDs and parcel IDs. Both numbers have type `u64` and value `12`. The function `at_harbor` accepts only a warehouse ID.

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

## Type annotations and numeric conversion

`count: i64 = 40;` specifies the type `i64`. Both `count: infer = 40;` and `count: = 40;` infer the type from the initial value. Either spelling in a [syntax profile](/en/syntax/overview/) yields the same type.

To use a number of a known type as another type, write the destination in `T(value)` or `convert<T>(value)`. Both succeed if the destination can represent the value exactly. Otherwise execution stops at the conversion. Other [numeric conversions](/en/reference/numeric-conversions/) let you choose rounding or saturation.

Ordinary integer arithmetic stops on overflow or division by zero. To keep the low bits of a result, choose [operations such as `wrapping_add`](/en/reference/operators/).

## Numeric literal suffixes and scientific notation

A numeric literal is a number written directly in source code. A suffix such as `u16` in `1250u16` specifies its type. If neither a suffix nor the surrounding expression supplies a type, integers default to `i64` and floating-point literals to `f64`.

When the compiler infers an array type from its initial value, the first element determines the element type. This example stores readings in millivolts and displays them in volts.

```cerune title="voltage.ceru"
millivolts: = [1250u16, 2500];
volts_per_mv: f32 = 1.0e-3;
for (mv: in millivolts) {
    print(f32(mv) * volts_per_mv);
}
```

```sh
cerune run voltage.ceru
```

```text
1.25
2.5
```

- The first element is `1250u16`, so `2500` also takes type `u16`.
- `1.0e-3` means 1.0 × 10⁻³, or 0.001. The declaration gives this number type `f32`. Before multiplying, `f32(mv)` converts the reading to the same type.

Try changing line 1 to `millivolts: = [1250, 2500u16];`. The compiler reports a mismatch because the first element is an `i64` and the second a `u16`. Write `millivolts: [u16; 2] = [1250, 2500];` to give both elements type `u16`.

[Numeric literal rules](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.en.md#numeric-literals)

## Examples by type

[Product and sum types](/en/types/compounds/) compares grouping related values with selecting a variant and extracting its fields. The following examples run on v0.13.0.

- [hello.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/hello.ceru) — Integer bindings and addition
- [floating_point.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/floating_point.ceru) — `f32` and `f64`
- [string_byte_length.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/string_byte_length.ceru) — UTF-8 byte lengths
- [array_iteration.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/array_iteration.ceru) — Fixed-length array iteration
- [product-point.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/product-point.ceru) — Named product types
- [sum_lookup.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/sum_lookup.ceru) — `enum` and `match`

## Primary sources

The language specification gives value ranges, conversion rules, evaluation order and runtime failure conditions.

- [Language reference](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.en.md)
- [Feature status](https://github.com/Cerune-Lang/Cerune/blob/master/docs/design/language-roadmap.en.md)
