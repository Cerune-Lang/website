---
title: v0.14.0 development examples
description: Weigh parcels with loops and functions, name existing types and choose a style for conditions and blocks.
---

:::caution[Development build required]
The programs on this page use features **in development for v0.14.0**. With the published v0.13.0 compiler, try [three ways to search stock](/en/examples/recipes/).
:::

## Choose a programming style

For one shipment you might need only a total. For another, you might also keep a list of heavy parcels. Combine programming styles to get the results you need.

| Style to try | Development example |
| --- | --- |
| Imperative and procedural | [Start with the crate and add each item in a loop](#weigh-a-shipment-two-ways) |
| Functional and expression-oriented | [Pass a predicate to `filter`, `any` and `all`](/en/reference/development/#select-parcels-by-weight) |
| Generic | [Name array and function types with `Batch<T>` and `Predicate<T>`](/en/reference/development/#name-existing-types) |
| Walk through text | [Find the moon and count Unicode scalars with `fold`](/en/reference/development/#find-the-moon-in-a-shop-name) |
| Search with a comparison function | [Look up line numbers by name](#look-up-line-numbers-by-name) |
| Maps and sets | [Count stock movements by warehouse](#check-warehouse-insertion-order) |
| Chaining operations on a value | [Move a point with `start.move_right(5)`](#put-the-first-argument-before-the-dot) |

You can choose [parentheses around conditions](/en/reference/development/#choose-parentheses-for-conditions) and [braces or indentation](#switch-between-braces-and-indentation) with any of these approaches.

## Run the development compiler from source

Install Git and Rust with Cargo. On Windows, you also need MSVC and the Windows SDK. To get a fresh copy of the source, run these commands in a working directory.

```sh
git clone https://github.com/Cerune-Lang/Cerune.git
cd Cerune
git switch --detach 3d2d7a01926715961c94643545800eca9b9d3bea
```

From the directory containing `Cargo.toml`, run this command. For this page and the [development reference](/en/reference/development/), use a checkout whose help for `cerune fmt` lists both `--blocks` and `--conditions`.

```sh
cargo run --locked --bin cerune -- --help
```

The prefix `cargo run --locked --bin cerune --` builds and runs Cerune from this checkout, leaving your installed compiler in place. Everything after the final `--` goes to Cerune. For each program below, save the code under the filename shown above it in the directory containing `Cargo.toml`.

The examples were checked with [Cerune at 3d2d7a01](https://github.com/Cerune-Lang/Cerune/tree/3d2d7a01926715961c94643545800eca9b9d3bea). This build also prints `0.13.0` for `--version`. To try maps and sets, check that the checkout includes `examples/inventory_map.ceru`.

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

### Count parcels or keep their weights

Which of the five parcels `[500, 550, 700, 480, 550]` weigh more than 500 g? Both methods call the same predicate `heavy` once per parcel. A loop gives you the count of three. To use the weights later, `filter` keeps `[550, 700, 550]` in input order. Here we build that array and read its length.

Each timed batch checks the same five parcels 32 times. The program verifies a total count of 96 for each method. After three warmups per method, we timed ten pairs, alternating which method ran first. The table shows the median time per batch on one Windows x64 machine using a debug build of [bf3a67b9](https://github.com/Cerune-Lang/Cerune/tree/bf3a67b9ba512b286e162901502fce034874b92d).

| Execution method | Count in a loop | Collect with `filter` and count |
| --- | ---: | ---: |
| VM | 8,395,900 ns | 13,904,950 ns |
| Cerune Native (linked with Clang) | 17,000 ns | 37,100 ns |

<details><summary>Show the timing program and commands</summary>

```cerune title="measure-parcel.ceru"
import "std:collections::transform" as transform;
import "std:time" as time;

type Mass = i64;
type Batch<T> = [T];
type Predicate<T> = fn(T) -> bool;

fn heavy(grams: Mass) -> bool {
    return grams > 500;
}

fn count(borrow weights: Batch<Mass>, test: Predicate<Mass>, collect: bool) -> i64 {
    if collect {
        matches: = transform::filter(borrow weights, test);
        return array_len(matches);
    }
    mut n: = 0;
    for (weight: Mass in borrow weights) {
        if invoke(test, weight) {
            n = n + 1;
        }
    }
    return n;
}

fn measure(borrow weights: Batch<Mass>, collect: bool) -> i64 {
    mut total: = 0;
    for (mut i: i64 = 0; i < 32; i = i + 1) {
        total = total + count(borrow weights, fn heavy, collect);
    }
    return total;
}

fn main() -> void {
    weights: = [500, 550, 700, 480, 550];
    for (mut i: i64 = 0; i < 3; i = i + 1) {
        if measure(borrow weights, false) != 96 || measure(borrow weights, true) != 96 {
            print("warmup mismatch");
            return;
        }
    }
    for (mut i: i64 = 0; i < 10; i = i + 1) {
        first_collects: = i % 2 == 1;
        second_collects: = !first_collects;
        start: = time::monotonic_ns();
        first: = measure(borrow weights, first_collects);
        middle: = time::monotonic_ns();
        second: = measure(borrow weights, second_collects);
        finish: = time::monotonic_ns();
        if first != 96 || second != 96 {
            print("result mismatch");
            return;
        }
        if first_collects {
            print([finish - middle, middle - start]);
        } else {
            print([middle - start, finish - middle]);
        }
    }
}
```

Run it on the VM. Each line shows `[loop time, filter time]` in nanoseconds.

```sh
cargo run --locked --bin cerune -- run-vm measure-parcel.ceru
```

To try [Cerune Native](/en/how/linking/) in PowerShell on Windows x64, add Clang to `PATH` and install the MSVC build tools and Windows SDK. Choose a new directory name for the output.

```powershell
cargo run --locked --bin cerune -- build native measure-parcel.ceru --target x86_64-pc-windows-msvc --linker (Get-Command clang.exe).Source -o measure-parcel-build
.\measure-parcel-build\program.exe
```

</details>

[Change the array limit](/en/paradigms/compare/) to see when the program stops while collecting weights and when it stops copying the finished list.

## Switch between braces and indentation

For a named `fn` or an `if`, `else if`, `else`, `while` or `for` statement, you can end the header with `:` and indent the following lines with spaces. Keep `;` after each assignment or call. In an `if` statement, align `else` with its `if`. For a pattern binding, put `else:` after the value you are testing, as in the [row total](/en/reference/development/#sum-the-rows-that-contain-valid-integers).

In `parcels.ceru`, `wrap` is a closure that chooses a return value with an `if` expression. Keep braces for closures, `if` expressions, `match` and empty blocks `{}`.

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

The programs in `examples/` use different inputs. The first weighs batches of boxes for a total of 1650 g. The second moves a point from `(10, 20)` to `(15, 22)`. The third prints `packet=0007 flags=0x0a delta=-003`. The fourth counts parcels over 500 g with a loop and with `filter`. Both counts are 3 and the weights are `[550, 700, 550]`.

```sh
cargo run --locked --bin cerune -- run examples/parcel_totals.ceru
cargo run --locked --bin cerune -- run examples/point_path.ceru
cargo run --locked --bin cerune -- run examples/packet_log.ceru
cargo run --locked --bin cerune -- run examples/parcel_types.ceru
```

### Check warehouse insertion order

The [array example for v0.13.0](/en/reference/collections/#count-stock-movements-by-warehouse) searches warehouse IDs in ascending order. The [inventory example](https://github.com/Cerune-Lang/Cerune/blob/3d2d7a01926715961c94643545800eca9b9d3bea/examples/inventory_map.ceru) uses [a map and a set in the development build](/en/reference/development/#look-up-stock-by-warehouse-id) to update totals as each record arrives.

```sh
cargo run --locked --bin cerune -- run examples/inventory_map.ceru
```

```text
[10, 4, 12]
(10, true, Some{value: (3, 9)})
(11, false, None{})
(12, true, Some{value: (2, 0)})
```

The records arrive in the order `10, 4, 12, 10, 12, 10`. The set `seen` lists each ID once, in order of first appearance, giving `[10, 4, 12]`. The running totals for warehouse 10 go from `(1, 4)` to `(2, 1)` to `(3, 9)`. ID 11 has no records, so the lookup returns `None`. The two movements for ID 12 cancel out, so `Some` holds `(2, 0)`.

- After `print(seen);`, add `print(set::remove(borrow seen, 4u64));` and `print(seen);`. Removing ID 4 gives `[10, 12]` and the original set still holds `[10, 4, 12]`.
- Change `collect(3)` to `collect(2)`. Inserting 12 as the third ID makes `try_insert` return `Err`. The [`?` operator](/en/reference/results/) returns the error to `main`, which prints the reason, `Full{}`.

The [comparison with arrays](https://github.com/Cerune-Lang/Cerune/blob/3d2d7a01926715961c94643545800eca9b9d3bea/experiments/timing/README.en.md#record-stock-changes-and-look-up-warehouses) uses the same six records sorted by warehouse ID. Compare the time and array storage needed to update totals on each insertion or add them up at lookup time.

### Look up line numbers by name

In `examples/symbol_lookup.ceru`, each `Symbol` holds a name and a line number. The names are `add`, `add`, `append`, `size` and `size`, in that order. Use `ordered::equal_range_by(borrow symbols, "size", fn by_name)` to find every line with the name `size`.

```sh
cargo run --locked --bin cerune -- run examples/symbol_lookup.ceru
```

```text
(3, 5)
3
10
(3, 3)
```

The comparison function `by_name` returns a negative number if the name comes before the search string, zero for a match and a positive number if it comes after. With the array sorted in that order, `equal_range_by` from `std:collections::ordered` uses binary search to find the matching range.

The range `(3, 5)` covers indices 3 and 4. Reading `symbols[first .. end]` gives source lines 3 and 10. The name `remove` has no matches, so both ends of `(3, 3)` give its insertion point, 3.
