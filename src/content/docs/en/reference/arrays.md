---
title: Arrays
description: Cerune fixed-length and dynamic arrays, copying, updates, iteration, and limitations.
---

Cerune supports **fixed-length arrays** `[T; N]` and **dynamic arrays** `[T]`. Both store elements of a given type, but differ in how their lengths are represented and how values are created.

## Fixed-length arrays

`[i64; 3]` is an array type with three `i64` elements. Length is part of the type, so `[i64; 2]` and `[i64; 3]` are different types.

```cerune
values: [i64; 3] = [10, 20, 30];
print(values[1]);       // 20
print(array_len(values)); // 3
```

- Indices start at zero and have type `i64`.
- Array literals with incompatible element types or lengths fail type checking.
- Lengths may be positive integer literals or supported integer constants.
- Empty fixed-length array literals are not currently supported.

## Dynamic arrays

`[T]` represents an array whose length is known at runtime. **The literal `[10, 20, 30]` is a fixed-length array** and is not implicitly converted to a dynamic array.

```cerune
values: [i64] = array_copy([10, 20, 30]);
print(array_len(values)); // 3
```

| Operation | Behavior |
| --- | --- |
| `array_copy(values)` | Create an independent dynamic array from a fixed or dynamic array |
| `array_copy_range(values, start, end)` | Copy a half-open range `[start, end)` |
| `array_repeat::<T>(value, count)` | Create an array with `count` independent copies of `value` |
| `array_len(values)` | Return the outer array length as `i64` |

Range bounds use `i64` and must satisfy `0 <= start <= end <= length`. Equal bounds give an empty result. In v0.13.0, for example, `array_copy_range([1], 0, 0)` creates an empty array. In the [v0.14.0 development compiler](/en/examples/preview/), `array_empty::<i64>()` needs only the element type.

`array_repeat` requires an explicit type argument and a nonnegative `i64` count. A negative count causes a runtime failure. Both argument expressions are evaluated even when the count is zero.

## Copies and element updates

Arrays have **value-copy semantics**. Updating the original does not change a previously created copy. Nested dynamic arrays are also copied independently.

```cerune
mut values: [i64] = array_copy([10, 20, 30]);
saved: [i64] = values;
values[1] = 99;

print(values); // [10, 99, 30]
print(saved);  // [10, 20, 30]
```

A `mut` array binding permits element updates. Updating elements through an immutable binding fails type checking. A `mut` dynamic array binding may also be **reassigned to an array of a different length**, but this is not an append operation.

Negative or out-of-bounds indices cause runtime failures for both kinds of arrays. Nested indexed assignments evaluate and check each index in order before evaluating the right-hand side.

## Array iteration

Use `for … in` to process array elements in order:

```cerune
values: [i64; 3] = [4, 7, 9];
for (value: infer in values) {
    print(value);
}
```

Iteration **evaluates and copies the subject once at loop entry**. Updating the original array inside the loop does not change the elements being visited. To include an index, use `for (index: i64, value: infer in values)`.

`array_len` returns the **outermost length** of a nested array. For UTF-8 string byte lengths, use `byte_len` instead.

## Appending and capacity

`array_append(values, item)` returns an independent array with an extra element. To reuse reserved space on a mutable array, check the result as shown below.

```sh
cerune run examples/dynamic_arrays/reserve_retry.ceru
```

The [example](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/dynamic_arrays/reserve_retry.ceru) starts with `[10]`. The array is full, so `array_try_push` returns `false`. After `array_reserve(values, 3)`, retrying returns `true`. The array now holds `[10, 20]` with capacity 3. The earlier copy still holds `[10]`.

## Borrow a range

In [field_slice.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/dynamic_arrays/field_slice.ceru), `total(borrow packet.body.bytes[2 .. 4])` reads the last two bytes of `00 FF 0D 0A` without copying them. The range starts at index 2 and ends before 4. The sum is 13 + 10 = 23.

Declare the parameter as `borrow bytes: [u8]`. In loops, `in borrow values` reads the original array. Use `array_copy` to keep an owned copy after the call.

## Search within a slice

```cerune
import "std:bytes" as scan;
data: [u8; 4] = [65u8, 0u8, 13u8, 10u8];
lf: [u8; 1] = [10u8];
print(scan::find(borrow data[1 .. 4], borrow lf));
print(scan::starts_with(borrow data[1 .. 4], borrow lf));
```

```text
data          41  00  0D  0A
index          0   1   2   3
data[1 .. 4]      00  0D  0A
index              0   1   2
```

The search starts at NUL. LF is at index 3 in the original array and index 2 in the slice. The program prints `Some{value: 2}` and `false`.

## Search sorted data and manage a queue

Run these two programs from the [v0.13.0 source directory](/en/guide/getting-started/#repository-examples).

```sh
cerune run examples/ordered_lookup.ceru
cerune run examples/packet_fifo.ceru
```

The [delivery log](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ordered_lookup.ceru) searches the sorted times `[9, 10, 10, 10, 12, 14]` for minute 10. The `equal_range` function in `std:collections::ordered` returns `(1, 4)`, from index 1 up to but excluding 4. Adding the corresponding weights gives 4 + 3 + 8 = 15 kg. Minute 11 has no deliveries, so the range `(4, 4)` is empty.

The [packet queue](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/packet_fifo.ceru) stores packet indices in a two-slot array. When `plan_push` from `std:collections::fifo` returns `Full`, the program calls `plan_pop` to find the oldest entry. It delivers packet 7 before retrying packet 9. The output pairs `(7, 2)`, `(8, 1)` and `(9, 3)` give each packet number and its payload size in bytes.

## Memory limit

- The default limit on dynamic array element storage is 64 MiB. Set it with `--array-heap-limit <bytes>`.
- Copying may require both the original and new allocations at the same time.
- LLVM, QBE, and some other output paths require explicit targets or external tools. See the primary documentation for backend-specific constraints.

## Examples and primary sources

Runnable examples are maintained in the core Cerune repository:

- [array_iteration.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/array_iteration.ceru) — Fixed-array iteration and copies
- [array_length.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/array_length.ceru) — Lengths and nested arrays
- [constant_array_lengths.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/constant_array_lengths.ceru) — Array lengths from constants
- [dynamic_arrays/copy.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/dynamic_arrays/copy.ceru) — Dynamic array copying, updates, and ranges
- [dynamic_arrays/repeat.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/dynamic_arrays/repeat.ceru) — Constructing arrays with a specified count
- [Dynamic array examples](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/dynamic_arrays/README.en.md)

This page is a summary. Consult the [language reference](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.en.md) and [dynamic array design](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/owned-arrays.en.md) for precise evaluation order, ownership, bounds checks, and runtime failure conditions.
