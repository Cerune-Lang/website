---
title: Math and pseudorandom numbers
description: Sum an array, find an integer square root, check numeric limits, and reproduce test data from a seed.
---

Use `std:math` to sum an array or compare numbers. Use `std:random` to repeat a calculation with the same test data. Each example runs as a single file.

## Array sums, comparisons and integer square roots

| Function in `std:math` | Return value |
| --- | --- |
| `sum(borrow samples)` | The sum in the element type, starting at zero and adding each element in order. An empty slice gives zero |
| `isqrt(n)` | The integer part of the square root of a `u64`, returned as a `u64`. The largest input, `18446744073709551615u64`, gives `4294967295` |
| `min(a, b)`, `max(a, b)` | The smaller and larger of two numbers of the same type, respectively. Each returns that type |

Combine three boxes of tiles to make the largest possible square. Find how many tiles fit along one side and how many are left over.

```cerune title="tiles.ceru"
import "std:math" as math;

boxes: [u64; 3] = [10, 11, 17];
total: = math::sum(borrow boxes);
side: = math::isqrt(total);
print(total);
print(side);
print(total - side * side);
```

```text
38
6
2
```

The boxes contain 38 tiles. Six rows of six use 36 tiles and leave two. A square with seven rows would take 49 tiles.

Choose an [array](/en/reference/arrays/) element type wide enough for the sum. For example, adding `[255, 1]` as `u8` stops execution with `integer-overflow` at the second addition. With `u16` elements the sum is `256`.

On a tie, `min` and `max` return the left argument. For example, `min(-0.0f64, 0.0f64)` gives `-0`. If either argument is NaN, they return the first NaN from the left.

## Parsing integers and checking numeric ranges

In `std:num::range`, `parse_u64(text, start, end)` and `parse_i64(text, start, end)` read a decimal integer from UTF-8 byte offset `start` up to, but excluding, `end`. They return `ParseU64` and `ParseI64` from `std:num`, respectively. A valid integer gives `Value`. An empty field, invalid offsets or malformed text give `InvalidFormat`. A number outside the type’s range gives `OutOfRange`.

A device stores the radius in millimeters as a single unsigned byte. If the number between `r=` and `mm` fits in 0 through 255, multiply it by 2π to print the circumference in millimeters.

```cerune title="circumference.ceru"
import "std:math::constants" as constants;
import "std:num" as num;
import "std:num::limits" as limits;
import "std:num::range" as field;

for (label: in ["r=12mm", "r=300mm", "r=?mm"]) {
    end: = byte_len(label) - 2;
    num::ParseU64::Value { value: mm } = field::parse_u64(label, 2, end) else {
        print("invalid radius");
        continue;
    };
    if mm > u64(limits::U8_MAX) {
        print("radius exceeds 255 mm");
        continue;
    }
    print(f64(mm) * constants::F64_TAU);
}
```

```text
75.398223686155035
radius exceeds 255 mm
invalid radius
```

The value `300` fits in `u64` but exceeds the device limit, `U8_MAX`. The parser returns `InvalidFormat` for `?`, so the program enters the `else` block.

[Parse an entire string as an integer](/en/reference/strings/) · [Convert between numeric types](/en/reference/numeric-conversions/)

## Mathematical constants and numeric limits

In `std:math::constants`, append `PI` (π), `TAU` (2π), `E` (Euler’s number) or `SQRT_2` (√2) to `F32_` or `F64_`. Each value rounds to the precision of `f32` or `f64`, respectively. A half turn measures `F64_PI` radians and a full turn measures `F64_TAU` radians.

| Quantity | Module and examples |
| --- | --- |
| Integer limits and bit width | In `std:num::limits`, `U8_MIN`, `U8_MAX` and `U8_BITS` are `0u8`, `255u8` and `8i64`. The module covers signed and unsigned integers of 8, 16, 32 and 64 bits |
| Floating-point range | In `std:num::float::limits`, `F64_MIN` and `F64_MAX` are the most negative and most positive finite values. `F64_MIN_POSITIVE` is the smallest positive normal value and `F64_MIN_SUBNORMAL` the smallest positive subnormal value |
| Gap from 1 to the next larger floating-point number | In the same module, `F32_EPSILON` is 2⁻²³ and `F64_EPSILON` is 2⁻⁵² |

[Use constants](/en/reference/constants/) · [Standard module constants](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.en.md#standard-module-constants)

## Seeds and state in pseudorandom sequences

A **pseudorandom sequence** starts from an initial value, or seed, and follows a fixed calculation. Starting from the same seed reproduces the same test data. To advance one step, pass the previous result to `next_u31(state: u32) -> u32` from `std:random`.

```cerune title="sequence.ceru"
import "std:random" as random;

seed: u32 = 1337;
mut state: u32 = seed;
for (mut i: i64 = 0; i < 3; i = i + 1) {
    state = random::next_u31(state);
    print(state);
}
print(random::next_u31(seed));
```

```text
64538327
1478294467
18110394
64538327
```

The last call uses the original seed, `1337`, so the fourth line repeats the first. To resume partway through, save the last `state`. Passing `1478294467` from line two reproduces `18110394` on line three.

`next_u31` computes `state × 48271` in `u64` and returns the remainder after division by `2147483647`. For a varying sequence, choose a seed from **1 through 2147483646**. Seeds `0`, `2147483647` and `4294967294` give a remainder of zero and keep producing zeros.

[Sum a slice of an array](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/sample_window.ceru) · [Pass the seed and count as arguments](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/arguments/seed.ceru)
