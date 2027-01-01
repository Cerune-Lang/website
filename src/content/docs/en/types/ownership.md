---
title: Array ownership and borrowing
description: How array arguments are passed, how slice indices work, how long a borrow lasts and how to keep values after a function returns.
---

The **owner** of an array holds its elements as part of its own value. **Borrowing** lets a function read the caller's array for the duration of a call. The function can read the requested range directly, so the caller can pass it without copying the array.

## Array types and parameter passing

[Fixed-length and dynamic arrays](/en/reference/arrays/) both hold elements of one type in order. A function's parameter declaration determines whether it takes an array by value or borrows it.

| Parameter | What the function receives |
| --- | --- |
| `values: [T; N]` | A fixed-length array by value. The type includes the element type `T` and the length `N`, a positive integer. |
| `values: [T]` | A dynamic array by value. Its length is determined at run time. |
| `borrow values: [T]` | A read-only slice covering all or part of a fixed-length or dynamic array. |

Passing an array by value gives the caller and the function independent values. To keep borrowed elements after a call, the function can return a new dynamic array. Use `array_copy(values)` to copy the whole slice or `array_copy_range(values, start, end)` to copy part of it.

In the v0.14.0 development build, you can also [borrow a named product](/en/reference/product-types/#borrowing-a-named-product) containing an array. For example, `borrow batch: Batch<i64>` gives read access to both a label for the time of day and the readings.

## Slice ranges and borrow lifetimes

The range `borrow a[start .. end]` runs from `start` up to but excluding `end`. Both endpoints have type `i64`. Cerune evaluates the two endpoints once each, from left to right, and checks that `0 <= start <= end <= array_len(a)`. The slice has length `end - start` and its indices start at zero. Equal endpoints give an empty slice.

The **lifetime of a borrow** is the time during which the borrowed range is available. For a function argument it starts when `borrow` selects the array and ends when the function returns. Multiple arguments can borrow the same array for reading. Once the function returns, the caller can update the original array if it was declared with `mut`.

## Borrowing a slice and copying its contents

A batch contains five parcels. Keep the readings for the second and third parcels before correcting the records. Save this code as `types_ownership.ceru` and run it with Cerune v0.13.0.

```cerune title="types_ownership.ceru"
fn keep(borrow grams: [i64]) -> [i64] {
    return array_copy(grams);
}

mut weights: = [500, 550, 700, 480, 550];
before: = keep(borrow weights[1 .. 3]);
weights[1] = 500;
print(before);
print(weights);
print(before[0] > 500);
print(weights[1] > 500);
```

```sh
cerune run types_ownership.ceru
```

```text
[550, 700]
[500, 500, 700, 480, 550]
true
false
```

| Step | Who owns the readings and what they contain |
| --- | --- |
| Call `keep` | The caller owns the fixed-length array `weights`. The function can read elements at indices 1 and 2 as `grams[0]` and `grams[1]`. |
| Evaluate `array_copy(grams)` | The function copies two elements into a dynamic array and returns it. |
| Update `weights[1]` | The caller's copy still holds 550 g at `before[0]`. The original record at `weights[1]` now holds 500 g. |

Testing whether the second parcel weighs more than 500 g gives `true` before the correction and `false` afterward. The third parcel still weighs 700 g.

### Return types and range checks

Try each change on the original code.

- Change line 2 to `return grams;`. The type checker points to `grams` at `2:12` and reports `use array_copy to keep a borrowed slice`. Restore `return array_copy(grams);` to give the caller an array it can own.
- Replace `weights[1 .. 3]` with `weights[1 .. 6]`. The endpoint 6 exceeds the array length of 5, so the program stops at run time with `array-range-out-of-bounds`.

### Returning just the test result

Suppose you only need to remember whether the second parcel exceeded 500 g before the correction. In the original code, change the return type of `keep` to `bool` and write `return grams[0] > 500;`. Remove the first `print(before);` and change `print(before[0] > 500);` to `print(before);`. You get the same `true` and `false` without copying the array.

When processing several parcels, [counting matches or keeping their weights](/en/paradigms/compare/) also affects how much space you need for dynamic arrays.
