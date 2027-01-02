---
title: Features and examples in the v0.14.0 development build
description: Try array transformations, type aliases, function values, block formatting, dot notation, integer formatting, maps, sets and binary search with the development compiler.
---

:::caution[Development build required]
The programs on this page use features **in development for v0.14.0**. With the published v0.13.0 compiler, try [three ways to search stock](/en/examples/recipes/).
:::

## Examples by feature

Choose array operations based on the result you need. For example, use `fold` to compute a total or `filter` to keep matching elements for later use.

| Style or feature | Development example |
| --- | --- |
| Imperative and procedural | [Start with the crate and add each item in a loop](#array-totals-with-loops-map-and-fold) |
| Functional and expression-oriented | [Pass a predicate to `filter`, `any` and `all`](/en/reference/development/#filtering-and-short-circuiting-with-predicates) |
| Borrowed records and paired columns | [Weigh boxes without copying each row and check the lengths of two columns](/en/paradigms/compare/#weighing-boxes-by-row-and-by-column) |
| Generic | [Name array and function types with `Batch<T>` and `Predicate<T>`](/en/reference/development/#type-aliases-and-type-arguments) |
| Unicode scalar iteration | [Find the moon and count Unicode scalars with `fold`](/en/reference/development/#utf-8-byte-offsets-and-unicode-scalar-values) |
| Generic function values | [Find functions and constants by file number and name](#declaration-lookup-by-file-and-name) |
| Function values that borrow arguments | [Calculate box counts and total weights for a shipping manifest](#box-count-and-total-weight) |
| Binary search with a comparison function | [Look up line numbers by name](#binary-search-with-a-comparison-function) |
| Maps and sets | [Count stock movements by warehouse](#insertion-order-in-maps-and-sets) |
| Double-ended queues | [Add an urgent task at the front and cancel the last task](/en/reference/development/#double-ended-queues) |
| Bitsets | [Record the first visit to each block in a loop](/en/reference/collections/#tracking-visits-with-a-bitset) |
| Typed IDs | [Connect the entry, body and exit of a loop](/en/reference/collections/#arenas-and-typed-ids) |
| Function calls with dot notation | [Move a point with `start.move_right(5)`](#dot-notation-and-the-first-argument) |

You can choose [parentheses around conditions](/en/reference/development/#parentheses-around-conditions) and [braces or indentation](#block-syntax-and-formatting) with any of these approaches.

## Run the development compiler from source

Install Git and Rust with Cargo. On Windows, you also need MSVC and the Windows SDK. To get a fresh copy of the source, run these commands in a working directory.

```sh
git clone https://github.com/Cerune-Lang/Cerune.git
cd Cerune
git switch --detach bd1904fef90ffecbeaacff77e5691db59c361159
```

From the directory containing `Cargo.toml`, run this command. For this page and the [development reference](/en/reference/development/), look for `cerune repl syntax show` in the help output and `--blocks`, `--conditions` and `--function-bodies` under `cerune fmt`.

```sh
cargo run --locked --bin cerune -- --help
```

The prefix `cargo run --locked --bin cerune --` builds and runs Cerune from this checkout, leaving your installed compiler in place. Everything after the final `--` goes to Cerune. For each program below, save the code under the filename shown above it in the directory containing `Cargo.toml`.

The examples were checked with [Cerune at bd1904fe](https://github.com/Cerune-Lang/Cerune/tree/bd1904fef90ffecbeaacff77e5691db59c361159). This build also prints `0.13.0` for `--version`. The checkout includes `examples/symbol_index.ceru` for hash tables and `examples/symbol_keys_by_type.ceru` for generic function values. See `examples/search_rows.ceru` for a search that borrows each row and `examples/recall.ceru` to [borrow both the row and the query](/en/reference/collections/#borrowing-both-the-row-and-the-query).

## Array totals with loops, map and fold

A loop can update a running total as it processes each element. The `map` function applies a function to each element and stores the results in a new array in input order. The `fold` function starts with an initial value, then combines the running result and the next element until it has a single value.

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

1. The loop sets `total` to the crate’s weight and adds the weight of each item and its wrapping. The first line prints `900`.
2. Passing `wrap` to `map` gives the wrapped weights `[250, 0, 550]`. Starting with the crate’s weight, `fold` uses `add` to produce the same total of `900`.
3. `array_empty::<i64>()` creates a dynamic array of length zero. With no items to process, `fold` returns the initial value of 100.

### Counting in a loop and collecting matches with filter

To get a count, increment a counter in a loop for each match. To use the weights later, `filter` collects the matching elements in input order. Here we read the length of the resulting array.

Of the five parcels `[500, 550, 700, 480, 550]`, three exceed 500 g. Their weights are `[550, 700, 550]`. Both methods call the predicate `heavy` once per parcel. The timing program uses the type aliases `Mass` for a weight, `Batch<Mass>` for an array of weights and `Predicate<Mass>` for the type of the predicate.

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

## Block syntax and formatting

For a named `fn` or an `if`, `else if`, `else`, `while` or `for` statement, you can end the header with `:` and indent the following lines with spaces. Keep `;` after each assignment or call. In an `if` statement, align `else` with its `if`. For a pattern binding, put `else:` after the value you are testing, as in the [row total](/en/reference/development/#indented-blocks-and-binding-else).

Closures, `if` expressions, `match` and empty blocks `{}` retain their braces. In `parcels.ceru`, `wrap` is a closure that chooses a return value with an `if` expression. Compare its body with the loop body in the previews below.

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

## Dot notation and the first argument

In dot notation, Cerune evaluates the expression before the dot once and passes its value as the first argument. It evaluates the remaining arguments from left to right.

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

## Zero padding and minimum digit counts

Functions in `std:num::format` whose names end in `_padded` add leading zeros to reach the minimum digit count given by the second argument. The count can range from 0 through 20. Longer values keep all their digits. A minus sign precedes the padded digits and falls outside the count.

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

The first three calls return the formatted strings in `Some`. The last call requests 21 digits and returns [`None`](/en/reference/results/).

## Examples included with the source

The programs in `examples/` use different inputs. The commands below run them in the order shown.

| File | Feature | Expected result |
| --- | --- | --- |
| `parcel_totals.ceru` | Loop, `map` and `fold` | The batches weigh `[500, 550, 500]`. Adding the 100 g crate gives 1650 g with either method. |
| `parcel_weights.ceru` | [Borrowed records and `map_rows`](/en/paradigms/compare/#mapping-rows-and-computing-a-total) | Save one weight per box, then add them to the crate weight. Compare the array limits for a total alone and for an itemized list. |
| `point_path.ceru` | Chained calls with dot notation | The point moves from `(10, 20)` to `(15, 22)` |
| `packet_log.ceru` | Zero padding | `packet=0007 flags=0x0a delta=-003` |
| `parcel_types.ceru` | Type aliases and `filter` | Both the loop and `filter` count 3 parcels over 500 g. Their weights are `[550, 700, 550]`. |

```sh
cargo run --locked --bin cerune -- run examples/parcel_totals.ceru
cargo run --locked --bin cerune -- run examples/parcel_weights.ceru --array-heap-limit 112
cargo run --locked --bin cerune -- run examples/point_path.ceru
cargo run --locked --bin cerune -- run examples/packet_log.ceru
cargo run --locked --bin cerune -- run examples/parcel_types.ceru
```

### Box count and total weight

The [shipping manifest example](https://github.com/Cerune-Lang/Cerune/blob/5fcfcd158f0c0a5e4921acf11ed5ddc01137b5a2/examples/borrowed_operations.ceru) records the weight of each box in the first shipment. It groups boxes of equal weight in the second shipment. Each manifest needs the number of boxes and their total weight.

```sh
cargo run --locked --bin cerune -- run examples/borrowed_operations.ceru --array-heap-limit 56
```

```text
(3, 900)
(5, 1200)
```

| Record type | Function supplied for `count` | Function supplied for `grams` |
| --- | --- | --- |
| `Batch<i64>` | `fn count::<i64>` counts 3 array elements, one per box. | `fn sum_weights` adds 300 + 200 + 400 = 900 g. |
| `GroupedBatch` | `fn count_boxes` adds the counts on two rows, giving 2 + 3 = 5 boxes. | `fn weigh_lots` computes 2 × 300 + 3 × 200 = 1200 g. |

The `manifest` function receives [a pair of functions](/en/paradigms/objects/#operations-for-each-record-type) in `ops`. Both `invoke(ops.count, borrow batch)` and `invoke(ops.grams, borrow batch)` read the original array. The three weights in the first shipment take 24 bytes of dynamic array storage. The two pairs of counts and weights in the second take 32 bytes. A limit of 56 bytes covers both arrays.

Change `boxes: 3` to `boxes: 4` in the second shipment. It still has two rows, but one extra box adds 200 g. The second line now reads `(6, 1400)`.

### Insertion order in maps and sets

A map associates each key with a value. A set records each element once. In the [development build’s maps and sets](/en/reference/development/#maps-and-sets), updating a value under an existing key or adding an element again preserves the order of first insertion.

The [inventory example](https://github.com/Cerune-Lang/Cerune/blob/5fcfcd158f0c0a5e4921acf11ed5ddc01137b5a2/examples/inventory_map.ceru) processes one stock movement at a time. It stores warehouse IDs in the set `seen` and the number of movements and net change for each warehouse in the map `stock`. The [array example for v0.13.0](/en/reference/collections/#binary-search-and-matching-ranges) searches the same records sorted by warehouse ID.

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

The [comparison with arrays](https://github.com/Cerune-Lang/Cerune/blob/5fcfcd158f0c0a5e4921acf11ed5ddc01137b5a2/experiments/timing/README.en.md#record-stock-changes-and-look-up-warehouses) uses the same six records sorted by warehouse ID. Compare the time and array storage needed to update totals on each insertion or add them up at lookup time.

### Binary search with a comparison function

The `equal_range_by` function in `std:collections::ordered` performs binary search on an array sorted according to the supplied comparison function. It returns the first matching index and the index just past the last match. The comparison function returns a negative number if an element comes before the search key, zero for a match and a positive number if it comes after.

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

`by_name` compares each element’s name with the search string. The range `(3, 5)` covers indices 3 and 4. Reading `symbols[first .. end]` gives source lines 3 and 10. The name `remove` has no matches, so both ends of `(3, 3)` give its insertion point, 3.

[Matching and extracting keys](/en/reference/development/#matching-and-extracting-keys) compares the same search with a first match and a map that keeps the last declaration.

### Declaration lookup by file and name

Which lines declare `l::tick` and `r::tick`? In this [simplified example of name lookup in Ribune](https://github.com/Cerune-Lang/Cerune/blob/5fcfcd158f0c0a5e4921acf11ed5ddc01137b5a2/examples/symbol_keys_by_type.ceru), file 0 imports file 1 as `l` and file 2 as `r`. Both declare `tick`. Searching by name alone would send you to line 6 of file 1 for both `l::tick` and `r::tick`.

The `lookup` function returns the first row that matches both the file number and the name. The program looks up an alias to find the number of the imported file, `target`. It then searches that file for the function `tick` followed by the constant `limit`.

| Row type | Function passed to `lookup` | Values used for the key |
| --- | --- | --- |
| `Import` | `fn import_key` | Importing file number `owner` and alias `alias` |
| `Header` | `fn key::<Header>` | Declaring file number `source` and function name `name` |
| `Constant` | `fn key::<Constant>` | Declaring file number `source` and constant name `name` |

Both `Header` and `Constant` have `source` and `name` fields, so one definition of `key<T>` works for both. The call `key::<Header>(row)` returns the key for that row. The expression `fn key::<Header>` produces a [function value](/en/reference/development/#generic-function-values). The `lookup` function receives it as `key_of` and calls `invoke(key_of, row)` for each row it visits.

```sh
cargo run --locked --bin cerune -- run examples/symbol_keys_by_type.ceru
```

```text
Some{value: {source: 1, name: "tick", line: 6}}
None{}
Some{value: {source: 2, name: "tick", line: 9}}
Some{value: {source: 2, name: "limit", value: 30}}
```

The first two lines show the results for `l`. It declares `tick` on line 6 and has no `limit`, so the second lookup returns `None`. The last two lines show the results for `r`. It declares `tick` on line 9 and gives `limit` the value 30.

This `lookup` function borrows the array. Each `invoke` call passes `row` [by value](/en/types/ownership/). If you add a dynamic array to the row, passing that row to the function also copies the array. Try [borrowing one row at a time](/en/reference/collections/#borrowing-and-copying-rows-during-a-search) to compare the array storage required by `borrow rows[i]` and `row: = rows[i];`.
