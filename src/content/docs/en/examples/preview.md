---
title: v0.14.0 development examples
description: Preview indented blocks, map and fold, empty arrays, dot calls and zero-padded numbers in a development build.
---

:::caution[Development build required]
Indented blocks, `map` and `fold`, `array_empty`, dot calls and zero-padded integers are **in development for v0.14.0**. With the published v0.13.0 compiler, try [three ways to search stock](/en/examples/recipes/).
:::

## Run the development compiler from source

Install Git and Rust with Cargo. On Windows, you also need MSVC and the Windows SDK. To get a fresh copy of the source, run these commands in a working directory.

```sh
git clone https://github.com/Cerune-Lang/Cerune.git
cd Cerune
```

The examples on this page were tested at [development commit `6e2e045d`](https://github.com/Cerune-Lang/Cerune/tree/6e2e045dca98df54045f87c18f12228b07f1c404). From the directory containing `Cargo.toml`, run this command and check that the help for `cerune fmt` lists `--blocks`.

```sh
cargo run --locked --bin cerune -- --help
```

The prefix `cargo run --locked --bin cerune --` builds and runs Cerune from this checkout, leaving your installed compiler in place. Everything after the final `--` goes to Cerune. For each program below, save the code under the filename shown above it in the directory containing `Cargo.toml`.

## Weigh a shipment two ways

An empty crate weighs 100 g. Each item needs 50 g of wrapping paper. The items weigh 200 g and 500 g. A zero marks an empty slot that needs no paper.

```cerune title="parcels.ceru"
import "std:collections::transform" as transform;

fn add(total: i64, grams: i64) -> i64:
    return total + grams;

contents: = [200, 0, 500];
paper: i64 = 50;
crate: i64 = 100;

mut total: i64 = crate;
for (grams: in borrow contents):
    if grams > 0:
        total = total + grams + paper;
print(total);

wrap: = fn [paper: i64](grams: i64) -> i64 {
    return if grams > 0 { grams + paper } else { 0 };
};
weights: = transform::map(borrow contents, wrap);
print(weights);
print(transform::fold(borrow weights, crate, fn add));

empty: = array_empty::<i64>();
print(transform::fold(borrow empty, crate, fn add));
```

```sh
cargo run --locked --bin cerune -- run parcels.ceru
```

```text
900
[250, 0, 550]
900
100
```

1. The loop starts with the crate’s weight and updates `total` each time it wraps an item.
2. `map` calls `wrap` in order and puts the wrapped weights in a new array, `[250, 0, 550]`. Starting with the crate’s weight, `fold` passes the running total and the next weight to `add`. Both methods give 900 g.
3. `array_empty::<i64>()` creates a dynamic array of length zero. With no items to process, `fold` returns the initial value of 100.

## Switch between braces and indentation

For a named `fn` or an `if`, `else if`, `else`, `while` or `for` statement, you can end the header with `:` and indent the following lines with spaces. Keep the `;` at the end of each statement and align `else` with its `if`.

In the program above, `wrap` is a closure that chooses a return value with an `if` expression. Keep braces for closures, `if` expressions, `match` and empty blocks `{}`.

```sh
cargo run --locked --bin cerune -- fmt parcels.ceru --blocks braces
cargo run --locked --bin cerune -- fmt parcels.ceru --blocks indent
cargo run --locked --bin cerune -- fmt parcels.ceru --blocks preserve
```

The three commands preview braces, indentation and the existing block style, respectively. To require indentation in a [project](/en/guide/projects/), put this setting in `Cerune.toml`.

```toml
[syntax]
blocks = "indent"
```

Use `"braces"` to require braces. The default `"either"` accepts both forms in the same file.

## Put the first argument before the dot

Move a point five units to the right. Both `move_right(start, 5)` and `start.move_right(5)` call the same function.

```cerune title="move.ceru"
type Point {
    x: i64,
    y: i64,
}

fn move_right(point: Point, distance: i64) -> Point:
    return Point { ..point, x: point.x + distance };

start: = Point { x: 10, y: 4 };
next: = start.move_right(5);
print(next == move_right(start, 5));
print((start.x, next.x, next.y));
```

```sh
cargo run --locked --bin cerune -- run move.ceru
```

```text
true
(10, 15, 4)
```

The first line prints `true` because the two calls give equal results. The [update expression](/en/reference/product-types/) copies the coordinates with `..point` and returns a new point with `x` set to 15. The original `x` stays at 10 and the new `y` stays at 4.

In `start.move_right(5).move_right(2)`, the first call supplies the first argument to the next call. This gives the same `x` coordinate of 17 as `move_right(move_right(start, 5), 2)`.

## Pad integers with zeros

Use four digits for a packet number, two for hexadecimal flags and three for a change in byte count.

```cerune title="digits.ceru"
import "std:num::format" as fmt;

print(fmt::decimal_u64_padded(7u64, 4));
print(fmt::hex_u64_padded(10u64, 2));
print(fmt::decimal_i64_padded(-3i64, 3));
print(fmt::decimal_i64_padded(42i64, 21));
```

```sh
cargo run --locked --bin cerune -- run digits.ceru
```

```text
Some{value: "0007"}
Some{value: "0a"}
Some{value: "-003"}
None{}
```

The second argument is the minimum digit count, from 0 through 20. A minus sign comes before the padded digits. Longer values keep all their digits. The last call requests 21 digits and returns [`None`](/en/reference/results/).

## Run the examples included with the source

The programs in `examples/` use different inputs. The first weighs batches of boxes for a total of 1650 g. The second moves a point from `(10, 20)` to `(15, 22)`. The third prints `packet=0007 flags=0x0a delta=-003`.

```sh
cargo run --locked --bin cerune -- run examples/parcel_totals.ceru
cargo run --locked --bin cerune -- run examples/point_path.ceru
cargo run --locked --bin cerune -- run examples/packet_log.ceru
```
