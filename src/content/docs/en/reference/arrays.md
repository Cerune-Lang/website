---
title: Arrays
description: Fixed-length and dynamic array types, copies, borrowing, updates, iteration, capacity, and limits.
---

An **array** holds a sequence of elements of the same type `T`. Indices start at zero and have type `i64`. A **fixed-length array** `[T; N]` includes its length `N` in the type. A **dynamic array** `[T]` has a length determined at runtime.

## Fixed-length arrays

Specify `N` as an integer literal or the name of an integer constant with a value from 1 through `i64::MAX`. The type checker verifies that the element types and count in an array literal match the declared type.

For example, `[i64; 3]` holds three `i64` values. The length makes it a different type from `[i64; 2]`.

```cerune
values: [i64; 3] = [10, 20, 30];
print(values[1]);       // 20
print(array_len(values)); // 3
```

## Dynamic arrays

A dynamic array can start empty. The literal `[10, 20, 30]` has a fixed length. Use `array_copy` to copy its elements into a dynamic array.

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

Assigning an array copies its elements, including any nested arrays. Declare a variable with `mut` to update its elements. A mutable dynamic array variable can also hold a new array of the same element type and a different length.

```cerune
mut values: [i64] = array_copy([10, 20, 30]);
saved: [i64] = values;
values[1] = 99;

print(values); // [10, 99, 30]
print(saved);  // [10, 20, 30]
```

After the update to `values[1]`, `saved[1]` still holds the value `20` copied earlier. If you only need to read the original array, [borrowing](/en/types/ownership/) avoids the copy.

Negative or out-of-bounds indices cause runtime failures for both kinds of arrays. Nested indexed assignments evaluate and check each index in order before evaluating the right-hand side.

## Array iteration

A `for … in values` loop evaluates the array expression once and iterates over a copy in index order. If the loop updates the original, iteration still uses the values from the start of the loop. With `in borrow values`, the loop reads the original array directly. You can update it again after the loop ends.

```cerune
values: [i64; 3] = [4, 7, 9];
for (value: infer in values) {
    print(value);
}
```

To get both the index and the value, use `for (index: i64, value: infer in values)`.

For nested arrays, `array_len` counts the elements of the outermost array. Use `byte_len` to measure a string in bytes.

## Appending and capacity

The **length** of a dynamic array counts its elements. Its **capacity** counts all allocated slots, including unused ones. `array_append(values, item)` returns an independent array with one extra element at the end.

For a `mut` dynamic array, `array_reserve(values, total)` ensures space for at least `total` elements while preserving the current length and contents. `array_try_push(values, item)` evaluates `item` once. If a slot is available, it appends the element and returns `true`. If the array is full, it leaves the array unchanged and returns `false`.

```sh
cerune run examples/dynamic_arrays/reserve_retry.ceru
```

The [example](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/dynamic_arrays/reserve_retry.ceru) starts with `[10]`. The array is full, so `array_try_push` returns `false`. After `array_reserve(values, 3)`, retrying returns `true`. The array now holds `[10, 20]` with capacity 3. The earlier copy still holds `[10]`.

## Slices and read-only borrowing

A **slice** refers to a range of array elements. Passing `borrow values[start .. end]` lets a function read the original elements from `start` up to but excluding `end`. For bytes, declare the parameter as `borrow bytes: [u8]`. Use `array_copy` to keep a copy after the call.

In [field_slice.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/dynamic_arrays/field_slice.ceru), `total(borrow packet.body.bytes[2 .. 4])` reads the last two bytes of `00 FF 0D 0A` without copying them. The range starts at index 2 and ends before 4. The sum is 13 + 10 = 23.

In the v0.14.0 development build, a function can also [borrow the entire `Packet`](/en/reference/product-types/#borrowing-a-named-product). Declare the parameter as `borrow packet: Packet` and pass `borrow packet` at the call site. The function can then read the original `packet.body.bytes` array directly.

## Search positions within a slice

The `find` function in `std:bytes` counts from zero at the start of the supplied slice and returns the position of the first match. `starts_with` tests for a match at the very start of the slice.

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

## Searching sorted arrays and managing queues

The [collection modules](/en/reference/collections/) provide functions that use the order of array elements. `equal_range` finds the range of matching keys in an array sorted in ascending order. In a first-in, first-out queue, `plan_push` and `plan_pop` locate the next free slot and the oldest entry.

Run these two programs from the [v0.13.0 source directory](/en/guide/getting-started/#repository-examples).

```sh
cerune run examples/ordered_lookup.ceru
cerune run examples/packet_fifo.ceru
```

The [delivery log](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ordered_lookup.ceru) searches the sorted times `[9, 10, 10, 10, 12, 14]` for minute 10. The `equal_range` function in `std:collections::ordered` returns `(1, 4)`, from index 1 up to but excluding 4. Adding the corresponding weights gives 4 + 3 + 8 = 15 kg. Minute 11 has no deliveries, so the range `(4, 4)` is empty.

The [packet queue](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/packet_fifo.ceru) stores packet indices in a two-slot array. When `plan_push` from `std:collections::fifo` returns `Full`, the program calls `plan_pop` to find the oldest entry. It delivers packet 7 before retrying packet 9. The output pairs `(7, 2)`, `(8, 1)` and `(9, 3)` give each packet number and its payload size in bytes.

## Dynamic array storage and limits

- The default limit for dynamic array element storage is 64 MiB in total, including reserved slots. Set it with `--array-heap-limit <bytes>`.
- Copies can require space for the original and the copy at the same time. See the [example of returning a dynamic array](/en/paradigms/compare/) for a calculation of the space needed during a copy.
- Generating code with LLVM or QBE may require an explicit `--target` or external tools, depending on the output format.

## Examples and primary sources

The Cerune repository includes these runnable examples.

- [array_iteration.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/array_iteration.ceru) — Fixed-array iteration and copies
- [array_length.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/array_length.ceru) — Lengths and nested arrays
- [constant_array_lengths.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/constant_array_lengths.ceru) — Array lengths from constants
- [dynamic_arrays/copy.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/dynamic_arrays/copy.ceru) — Dynamic array copying, updates, and ranges
- [dynamic_arrays/repeat.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/dynamic_arrays/repeat.ceru) — Constructing arrays with a specified count
- [Dynamic array examples](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/dynamic_arrays/README.en.md)

This page is a summary. Consult the [language reference](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.en.md) and [dynamic array design](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/owned-arrays.en.md) for precise evaluation order, ownership, bounds checks, and runtime failure conditions.
