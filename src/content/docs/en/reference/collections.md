---
title: Search, sorting and queues
description: Learn about array search, sorting and queues in Cerune v0.13.0 and explore borrowed rows, hash indexes, bitsets and typed arena IDs in the v0.14.0 development build.
---

The `std:collections` modules let you search arrays and choose a reading order while keeping the input in place. Choose a function based on whether you need a value, an index or a range.

## Search ranges and return values

In Cerune v0.13.0, use `borrow` to pass [an array or a slice](/en/reference/arrays/). Each index is an `i64`. **Index 0 is the first element of the range you pass.**

| Result | Module to import | Function |
| --- | --- | --- |
| Value at an index | `std:collections` | `get` |
| First index of an equal value | `std:collections` | `position` |
| First or last index satisfying a condition | `std:collections::search` | `position_if`, `rposition_if` |
| All matching indices in input order | `std:collections::select` | `positions_if` |
| First range matching a sequence of consecutive elements | `std:collections::search` | `find_range` |
| First insertion point in an ascending array of integers | `std:collections` | `lower_bound` |
| Range of equal values in an ascending array of integers | `std:collections::ordered` | `equal_range` |
| Indices for reading the original rows in sorted order | `std:collections::sort` | `stable_indices_by` |
| Initial queue state and next slots to write or read | `std:collections::fifo` | `start`, `plan_push`, `plan_pop` |

`get` returns the value in [`Some`](/en/reference/results/). A negative index or one at or beyond the length of the supplied range gives `None`. `position`, `position_if`, `rposition_if` and `find_range` return `Some` for a match and `None` for a miss.

When you [pass a test function](/en/examples/recipes/), `position_if` starts at the front and `rposition_if` starts at the back. Each stops at the first match it encounters. `positions_if` tests each element once and returns `[]` if none match. All three make zero calls on empty input. A division by zero in the test function stops execution at that expression.

## Stable sorting with indices

A **stable sort** keeps elements that compare as equal in their original order. Pass `stable_indices_by` a comparison function that returns `true` when the left element comes before the right. The result is an array of indices in sorted order. Use those indices across columns to keep the fields of each row together.

Save each example under the filename shown. Run the first with `cerune run departures.ceru`. Each row gives a destination in `stops[i]` and the minutes until departure in `minutes[i]`.

```cerune title="departures.ceru"
import "std:collections" as items;
import "std:collections::sort" as sort;

fn earlier(a: i64, b: i64) -> bool {
    return a < b;
}

stops: = ["Park", "Pier", "Park", "Hill"];
minutes: [i64; 4] = [8, 3, 4, 3];
print(items::position(borrow stops, "Park"));
print(items::get(borrow stops, 4));

order: = sort::stable_indices_by(borrow minutes, fn earlier);
print(order);
for (i: in borrow order) {
    print((minutes[i], stops[i]));
}
```

```text
Some{value: 0}
None{}
[1, 3, 2, 0]
(3, "Pier")
(3, "Hill")
(4, "Park")
(8, "Park")
```

`Park` appears twice. `position` returns its first index, 0. Index 4 is past the last row. The reading order is `[1, 3, 2, 0]`. For equal times, `earlier` returns `false` in both directions. The two departures in 3 minutes keep their original order, `Pier` followed by `Hill`.

## Binary search and matching ranges

With integers in ascending order, binary search roughly halves the remaining candidates at each comparison. The `lower_bound` function returns the first position whose value is at least the search key. The `equal_range` function returns `(first, limit)`, covering `limit - first` matches. If the key is absent, both positions give its insertion point.

Consider the sorted array `[3, 3, 4, 8]`. Looking up 3 gives 0 from `lower_bound` and `(0, 2)` from `equal_range`. The insertion point for 5 is 3, so its range is `(3, 3)`. For a value above the maximum, the insertion point equals the array length. An empty array gives insertion point 0 and range `(0, 0)`.

Warehouses 11 and 12 both show a net change of zero. Which one has stock records? Get the [v0.13.0 examples](/en/guide/getting-started/#repository-examples) and run the [inventory lookup](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/lookup_field.ceru).

```sh
cerune run examples/lookup_field.ceru
```

The warehouse IDs are sorted in ascending order, `[4, 10, 10, 10, 12, 12]`. The corresponding changes in stock are `[1, 4, -3, 8, 2, -2]`. Use the pair returned by `ordered::equal_range(borrow ids, key)` to add the changes from index `first` up to but excluding `limit`.

| Warehouse | Matching range | Changes in units | `rows` | `net` |
| --- | --- | --- | ---: | ---: |
| 10 | `(1, 4)` | `4, -3, 8` | 3 | 9 |
| 11 | `(4, 4)` | No records | 0 | 0 |
| 12 | `(4, 6)` | `2, -2` | 2 | 0 |

Warehouse 12 received two units and shipped two. The table covers the three valid IDs in the output. The other lines report `invalid format` for `未定` (undecided) and `out of range` for an ID too large for `u64`.

The [map and set in the development build](/en/reference/development/#maps-and-sets) let you save totals by warehouse ID and check which warehouses have records. To look up the latest inventory count, try the [hash index example](#hash-indexes-and-key-equality).

The [delivery example](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ordered_lookup.ceru) uses `[9, 10, 10, 10, 12, 14]` to select the three deliveries at minute 10 and add up their weights.

For a string lookup in records sorted by name, try [`equal_range_by` in the v0.14.0 development build](/en/examples/preview/#binary-search-with-a-comparison-function).

## Searching for a contiguous sequence

The `find_range` function returns the first contiguous match in `Some`. The pair gives the start of the match and the position just after its last element. A result of `(1, 3)` covers indices 1 and 2.

```cerune title="pattern.ceru"
import "std:collections::search" as search;

data: [i64; 6] = [9, 4, 2, 4, 2, 7];
key: [i64; 2] = [4, 2];
print(search::find_range(borrow data, borrow key));
print(search::find_range(borrow data[3 .. 6], borrow key));
print(search::find_range(borrow data[4 .. 6], borrow key));
print(search::find_range(borrow data[0 .. 0], borrow key[0 .. 0]));
```

```text
Some{value: (1, 3)}
Some{value: (0, 2)}
None{}
Some{value: (0, 0)}
```

The second search borrows `[4, 2, 7]` starting at index 3 of the original array. The match begins at the start of that slice, so the result is `(0, 2)`. An empty search sequence matches at `(0, 0)` even in an empty input.

## First-in, first-out queues

A **first-in, first-out** (FIFO) queue removes items in the order they were added. The `plan_push` and `plan_pop` functions calculate which slot to use and what the next state will be. The caller supplies the array and reads or writes that slot.

`fifo::start` returns an empty queue state with capacity equal to the length of the borrowed range. Keep using that same range. The example stores the number 17 in a single slot and then takes it out.

```cerune title="queue.ceru"
import "std:collections::fifo" as fifo;

fn main() -> void {
    mut slots: [i64; 1] = [0];
    start: = fifo::start(borrow slots);
    print(fifo::plan_pop(borrow slots, start));

    fifo::Push::Ready { index: at, next: one } =
        fifo::plan_push(borrow slots, start) else { return; };
    slots[at] = 17;
    print(fifo::plan_push(borrow slots, one));

    fifo::Pop::Ready { index: first, next: done } =
        fifo::plan_pop(borrow slots, one) else { return; };
    print(slots[first]);
    print(done.len);
}
```

```text
Empty{}
Full{}
17
0
```

Use the `index` in `Ready` to write or read the slot, then pass `next` to the next operation. After the pop, the slot still holds 17 and the number of waiting items, `done.len`, is 0.

Popping an empty queue returns `Empty`. Pushing to a full one returns `Full`. The result is `Invalid` if the capacity recorded in the `Cursor` differs from the length of the supplied range or if the head or count is out of bounds. The [packet delivery example](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/packet_fifo.ceru) handles a full queue by delivering the oldest packet and retrying the push.

In the v0.14.0 development build, a [double-ended queue](/en/reference/development/#double-ended-queues) uses the same `Cursor` and lets you push at the front and pop from the back too.

[Standard library guide and examples](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/standard-library.en.md)

## Borrowing and copying rows during a search

In the **v0.14.0 development build**, find the first parcel containing at least three items. Each `Parcel` row stores one weight per item in `weights`. Follow the [development build instructions](/en/examples/preview/#run-the-development-compiler-from-source) and save `find_parcel.ceru` next to `Cargo.toml`.

```cerune title="find_parcel.ceru"
type Parcel { weights: [i64] }

fn at_least_three(borrow parcel: Parcel) -> bool {
    return array_len(parcel.weights) >= 3;
}

fn find<T: Record>(borrow rows: [T], test: fn(borrow T) -> bool) -> i64 {
    mut i: i64 = 0;
    while i < array_len(rows) {
        if invoke(test, borrow rows[i]) { return i; }
        i = i + 1;
    }
    return -1;
}

parcels: = [
    Parcel { weights: array_copy([500]) },
    Parcel { weights: array_copy([300, 200, 400]) },
];
print(find(borrow parcels, fn at_least_three));
```

```sh
cargo run --locked --bin cerune -- run find_parcel.ceru
```

```text
1
```

The `test` parameter of `find` is a [function value that borrows one row](/en/reference/development/#function-values-that-borrow-arguments). Here `T` is `Parcel`, so `borrow rows[i]` passes one parcel at a time to `at_least_three`. The second parcel has three weights, so `find` returns its index, `1`. Change the condition to `>= 4` and the search returns `-1` because neither parcel qualifies.

For a test that takes a slice, use `fn(borrow [T]) -> bool` for `test` and pass a single row with `borrow rows[i .. i + 1]`. With a parameter of `borrow part: [Parcel]`, the test reads the same weights at `part[0].weights`.

### Array storage during the search

Append `--array-heap-limit 32` to the command. With `borrow rows[i]`, the test reads the original arrays, so the `4 × 8 = 32` bytes holding the four weights suffice. Now replace the `if` statement in the loop with these two lines.

```cerune title="find"
row: = rows[i];
if invoke(test, borrow row) { return i; }
```

The assignment `row: = rows[i];` copies the weights, and `borrow row` borrows that copy. The first copy is released at the end of its iteration. Copying the second parcel takes `3 × 8 = 24` bytes on top of the original 32. A limit of 55 stops execution at `rows[i]`. A limit of 56 prints the same result, `1`.

### Predicates and search direction

In `std:collections::search`, `position_by` starts at the front and `rposition_by` starts at the back. Each returns the first matching index it encounters in `Some`. Both count from zero at the start of the borrowed slice.

The predicate has type `fn(borrow T, Q) -> bool`. It borrows each row `T` and receives the query `Q` by value. Cerune evaluates the query expression once before searching. An empty slice gives `None{}` and zero calls to the predicate. Here the query is the minimum number of items per parcel. Save this as `search_rows.ceru`.

```cerune title="search_rows.ceru"
import "std:collections::search" as search;

type Parcel {
    weights: [i64]
}

fn contains_at_least(borrow parcel: Parcel, count: i64) -> bool {
    return array_len(parcel.weights) >= count;
}

parcels: = [Parcel { weights: array_copy([500]) }, Parcel { weights: array_copy([300, 200, 400]) }];

print(search::position_by(borrow parcels, 3, fn contains_at_least));
print(search::position_by(borrow parcels, 1, fn contains_at_least));
print(search::rposition_by(borrow parcels, 1, fn contains_at_least));
print(search::position_by(borrow parcels, 4, fn contains_at_least));
```

```sh
cargo run --locked --bin cerune -- run search_rows.ceru
```

```text
Some{value: 1}
Some{value: 0}
Some{value: 1}
None{}
```

Only the parcel at index `1` has at least three items. Both have at least one item, so searching from the front gives `0` and searching from the back gives `1`. Neither has four items, so the last call returns `None{}`. All four searches fit within `--array-heap-limit 32`.

If the query contains a dynamic array, the predicate receives a copy at every call. A query variable with one `i64` in its dynamic array needs 24 bytes across the caller, the search and the active predicate. The [execution tests](https://github.com/Cerune-Lang/Cerune/blob/5fcfcd158f0c0a5e4921acf11ed5ddc01137b5a2/tests/dynamic_arrays.rs) also check that a limit of 23 bytes stops execution as the search passes the query to the predicate.

### Borrowing both the row and the query

Find the first and last parcels that contain at least one recalled product. In `std:collections::search`, use `position_with` and `rposition_with` when both the row `T` and the query `Q` are records. The predicate has type `fn(borrow T, borrow Q) -> bool`. In [`recall.ceru`](https://github.com/Cerune-Lang/Cerune/blob/5fcfcd158f0c0a5e4921acf11ed5ddc01137b5a2/examples/recall.ceru), `needs_inspection` borrows one `Parcel` at a time and checks its product codes against the same `Recall` list.

```cerune title="recall.ceru"
import "std:collections" as items;
import "std:collections::search" as search;
import "std:option" as opt;

type Parcel {
    products: [i64]
}
type Recall {
    affected: [i64]
}

fn needs_inspection(borrow parcel: Parcel, borrow recall: Recall) -> bool {
    for (code: i64 in borrow parcel.products) {
        found: = items::position(borrow recall.affected, code);
        if found != opt::Option::<i64>::None {} {
            return true;
        }
    }
    return false;
}

parcels: = [Parcel { products: array_copy([101]) }, Parcel { products: array_copy([203, 110]) }, Parcel { products: array_copy([101, 305]) }];
recall: = Recall { affected: array_copy([110, 305]) };

print(search::position_with(borrow parcels, borrow recall, fn needs_inspection));
print(search::rposition_with(borrow parcels, borrow recall, fn needs_inspection));
```

```sh
cargo run --locked --bin cerune -- run recall.ceru
```

```text
Some{value: 1}
Some{value: 2}
```

From the front, `position_with` finds product `110` in the parcel at index `1`. From the back, `rposition_with` finds product `305` at index `2`.

Append `--array-heap-limit 56` to the command. The parcels hold five product codes and the recall list holds two. Each code is an `i64`, so `(5 + 2) × 8 = 56` bytes suffice for both searches.

To pass the query by value, change `position_with` and `rposition_with` to `position_by` and `rposition_by`. Remove `borrow` before `recall` in both calls and in the parameter list of `needs_inspection`. The search and the predicate each make a 16-byte copy of the recall list. Raise the limit to `56 + 16 × 2 = 88` bytes to get the same indices, `1` and `2`.

In the original example, change the recall list to `[501, 502]`. Neither code appears in the parcels, so both searches return `None{}`.

## Mapping array elements

In the v0.14.0 development build, `map` and `map_rows` in `std:collections::transform` borrow the input slice. They call `apply` once per element in order and return an array `[U]` in that same order.

| Function | Type of `apply` | Argument on each call |
| --- | --- | --- |
| `map<T, U>` | `fn(T) -> U` | An element by value, including a copy of any dynamic arrays in a record. |
| `map_rows<T: Record, U>` | `fn(borrow T) -> U` | One [named record](/en/reference/product-types/#borrowing-a-named-product). The function can read its arrays for the duration of the call. |

Both functions reserve one result slot per input before the first call. An empty range makes zero calls and returns an empty array. If `apply` returns the borrowed row itself, the result contains a copy. The [box weights example](/en/paradigms/compare/#mapping-rows-and-computing-a-total) compares array usage when each call returns just a number.

## Aggregating rows and columns

In the v0.14.0 development build, the folds in [`std:collections::transform`](https://github.com/Cerune-Lang/Cerune/blob/5fcfcd158f0c0a5e4921acf11ed5ddc01137b5a2/src/standard/collections_transform.ceru) start with `initial` and call `step` in input order. The first argument to `step` is the running value of type `A`. Each following call receives the value the previous call returned directly or inside `Ok`.

| Function | Type of `step` | Return value |
| --- | --- | --- |
| `fold<T, A>` | `fn(A, T) -> A` | Final value of type `A` |
| `fold_rows<T: Record, A>` | `fn(A, borrow T) -> A` | Final value of type `A` |
| `try_zip_fold<L, R, A>` | `fn(A, L, R) -> A` | `Result<A, LengthMismatch>` |
| `try_fold<T, A, E>` | `fn(A, T) -> Result<A, E>` | `Result<A, E>` |
| `try_fold_rows<T: Record, A, E>` | `fn(A, borrow T) -> Result<A, E>` | `Result<A, E>` |

Both `fold` and `fold_rows` borrow the input array. With `fold`, `step` receives each element by value. With `fold_rows`, it borrows one record at a time. Both return the initial value for an empty slice. The [box weight example](/en/paradigms/compare/#weighing-boxes-by-row-and-by-column) shows how much space a copy takes when a row contains a dynamic array.

`try_zip_fold` borrows two columns and passes elements at matching indices by value. The columns can have [different element types](/en/types/functions/#type-parameters-and-type-arguments). Import `std:result` as `res` and `std:collections::transform` as `transform` to name the [`Result`](/en/reference/results/) type in the box weight example as `res::Result<i64, transform::LengthMismatch>`.

- For equal lengths, `Ok` holds the final value in `value`. If both slices are empty, this is the initial value.
- For unequal lengths, `Err` holds a `LengthMismatch` in `error`. Its `left_len` and `right_len` fields give the two slice lengths as `i64` values. Cerune evaluates the argument expressions, including the slice bounds and initial value, before the call. The fold makes zero calls to `step`.

### Returning the first error

Both `try_fold` and `try_fold_rows` borrow the input array. With `try_fold`, `step` receives each element by value. With `try_fold_rows`, it borrows one record at a time. A successful fold returns the final value in `Ok`, or the initial value for an empty slice. The first `Err` ends the fold and passes the [error of type `E`](/en/types/functions/#inferring-the-error-type-from-the-return-type) unchanged to the caller.

The [element count example](https://github.com/Cerune-Lang/Cerune/blob/5fcfcd158f0c0a5e4921acf11ed5ddc01137b5a2/examples/shape_product.ceru) passes `fn inspect` to `try_fold` to check the axis lengths. Let `M` be the largest `i64`. For `[M, 2, 0]`, the zero-length axis makes the count zero, so the program skips the multiplication `M × 2`. For `[M, 2, 0, -3, -4]`, the check returns `NegativeDimension` at axis 3, counting from zero. The fold ends before it reaches `-4`.

In this example, [`?`](/en/reference/results/#propagating-failure-from-a-declaration) passes the `Err` back to the caller of `element_count`. The caller can print the error and continue with the next input. If `step` performs ordinary integer division by zero, [execution stops at the division](/en/reference/results/#capturing-runtime-failures-with-attempt).

## Hash indexes and key equality

:::caution[v0.14.0 development example]
Follow the [development build instructions](/en/examples/preview/#run-the-development-compiler-from-source) and save `warehouse_counts.ceru` next to `Cargo.toml`.
:::

An inventory check found 30 units at warehouse 7 and 12 at warehouse 3. A recount at warehouse 7 found 29 units. How can we look up the latest count for each warehouse repeatedly?

A [`Map`](/en/reference/development/#maps-and-sets) compares keys in insertion order, starting at the first entry. This works well for small tables or occasional lookups. A `HashMap` from `std:collections::hash` uses a **hash index** to find a starting slot for each key. Build the table once and pass `borrow stock` to reuse its index on every lookup.

```cerune title="warehouse_counts.ceru"
import "std:collections" as col;
import "std:collections::hash" as hash;
import "std:result" as res;

type Count { warehouse: u64, units: i64 }
type Stock = res::Result<hash::HashMap<u64, Count>, col::InsertError>;

fn warehouse(row: Count) -> u64 => row.warehouse;
fn hash_id(id: u64) -> u64 => id;
fn same(a: u64, b: u64) -> bool => a == b;

fn main() -> void {
    rows: = [
        Count { warehouse: 7, units: 30 },
        Count { warehouse: 3, units: 12 },
        Count { warehouse: 7, units: 29 },
    ];
    ops: = hash::keys(fn hash_id, fn same);
    match hash::try_index_by(borrow rows, fn warehouse, ops, 2) {
        Stock::Err { error: reason } => { print(reason); },
        Stock::Ok { value: stock } => {
            print(stock.keys.items);
            print(hash::position(borrow stock.keys, 3u64));
            print(hash::get(borrow stock, 7u64));
            print(hash::get(borrow stock, 3u64));
            print(hash::get(borrow stock, 11u64));
        },
    }
}
```

```sh
cargo run --locked --bin cerune -- run warehouse_counts.ceru
```

```text
[7, 3]
Some{value: 1}
Some{value: {warehouse: 7, units: 29}}
Some{value: {warehouse: 3, units: 12}}
None{}
```

The last argument to `try_index_by` limits the number of distinct warehouse IDs. Both IDs fit, so the third row updates the value for ID 7 in its original position. The insertion order is `[7, 3]`, and warehouse 7 has 29 units. Change the limit to 1 and the program prints `Full{}` when it tries to add ID 3 on the second row.

### Collisions and insertion order

This development build allocates twice the smaller of the row count and the limit in index slots. Three rows and a limit of two give four slots. The `hash_id` function returns the warehouse ID itself. The remainder after division by four gives the starting slot.

| ID | Slots visited | Result |
| --- | --- | --- |
| 7 | 3 | The first slot holds ID 7. |
| 3 | 3 → 0 | Slot 3 holds ID 7. The search wraps around and finds ID 3 at slot 0. |
| 11 | 3 → 0 → 1 | After comparing IDs 7 and 3, the search reaches an empty slot and returns `None`. |

Two keys that start at the same slot cause a **collision**. The `hash::position` function returns the index in insertion order. ID 3 was the second key inserted, so its position is 1 even though the search found it at slot 0.

Printing `stock.keys.slots` gives `[1, -1, -1, 0]`. Each slot stores an `i64` index in insertion order, with `-1` for an empty slot. In addition to the warehouse IDs and inventory rows, these four elements take `4 × 8 = 32` bytes.

When the hashes spread keys across the slots, a lookup can take just a few comparisons. If every key starts at the same slot, one lookup can compare every stored key. Inserting `n` distinct keys in that case takes `n × (n - 1) / 2` comparisons with earlier keys.

### Hash and equality functions

The call `hash::keys(fn hash_id, fn same)` pairs a function that computes a `u64` hash with a function that tests two keys for equality. Both functions should give consistent results for the same inputs during insertion and lookup.

- If `same(a, b)` is `true`, `hash_id(a)` and `hash_id(b)` must agree. The `same` function distinguishes unequal keys with identical hashes. Try returning `0u64` from `hash_id`. Insertion order and lookup results stay the same. All lookups now start at slot 0, so `stock.keys.slots` becomes `[0, 1, -1, -1]`.
- Each key must equal itself, and reversing the two arguments must give the same answer. If `a` equals `b` and `b` equals `c`, then `a` must equal `c`. Insertion returns `InvalidKey` if `same(a, a)` is `false`.
- For strings, use `hash::string_keys()`. This development build computes 32-bit FNV-1a over all UTF-8 bytes and compares strings with `==`.

For membership queries, start with an array such as `ids: [u64; 3] = [7, 3, 7];`. Build a `HashSet` with `hash::try_collect(borrow ids, ops, 2)`. Extract the set from `Ok` as `seen` and call `hash::contains(borrow seen, 3u64)`. [Read more about hash indexes for maps and sets](https://github.com/Cerune-Lang/Cerune/blob/5fcfcd158f0c0a5e4921acf11ed5ddc01137b5a2/docs/design/collection-hash.en.md).

## Tracking visits with a bitset

A bitset records membership with one bit per ID. When you traverse a graph, 1 can mean visited and 0 unvisited. In the v0.14.0 development build, [`std:collections::bitset`](https://github.com/Cerune-Lang/Cerune/blob/2ac32e230413a56428dd99cc746f66d6ac2510d3/docs/reference/language.en.md#bit-set-operations) borrows an array of `u64` values. Each element is one word with room for 64 IDs.

The number of possible IDs, `size`, and the ID to test, `bit`, both have type `i64`. The function `word_count(size)` divides `size` by 64, rounds up and returns the word count in [`Some`](/en/reference/results/). A size of 0 takes zero words. A negative size gives `None`.

IDs 0 through 64 take two words. ID 0 uses the lowest bit of `words[0]`, ID 63 uses its highest bit, and ID 64 uses the lowest bit of `words[1]`.

`plan_insert` computes the word with the specified bit set to 1. `plan_remove` sets that bit to 0 in the result. When you get `Edit::Ready`, write `value` to `words[index]`. The `changed` field is `true` if the bit changes. All other bits keep their values, including spare bits in the last word.

Follow the [development build instructions](/en/examples/preview/#run-the-development-compiler-from-source) and save this example next to `Cargo.toml`.

```cerune title="visited.ceru"
import "std:collections::bitset" as bits;

fn main() -> void {
    size: i64 = 65;
    mut words: [u64; 2] = [0, 0];
    print(bits::word_count(size));
    for (id: i64 in [63, 64, 63]) {
        bits::Edit::Ready { index: at, value: word, changed: added } =
            bits::plan_insert(borrow words, size, id) else { return; };
        words[at] = word;
        print((id, at, added));
    }
    print(bits::contains(borrow words, size, 64));
    print(bits::contains(borrow words, size, 65));
}
```

```sh
cargo run --locked --bin cerune -- run visited.ceru
```

```text
Some{value: 2}
(63, 0, true)
(64, 1, true)
(63, 0, false)
Some{value: true}
None{}
```

Each tuple shows the ID, the word index and whether this call added the ID. Inserting 63 again gives `false` because its bit is already 1.

`contains` returns the membership test in `Some`. The ID must be at least 0 and less than `size`. For an ID outside that range or an array of the wrong length, `contains` returns `None` and both edits return `Invalid`.

Change the initial `size` from 65 to 66. ID 65 is now in range and its bit still has its initial value of 0, so the last line becomes `Some{value: false}`.

### Following paths that revisit the same block

[`reachable_blocks.ceru`](https://github.com/Cerune-Lang/Cerune/blob/2ac32e230413a56428dd99cc746f66d6ac2510d3/examples/reachable_blocks.ceru) follows the [branches in the MIR](/en/how/flow/#branches-and-joins-in-mir) for `for_sum.ceru`. Each group of instructions, called a basic block, has an ID from 0 through 8.

The program adds the first destination at the front of a [double-ended queue](/en/reference/development/#double-ended-queues) and the other branch at the back. Each time it takes an ID from the front, it calls `plan_insert` and follows the outgoing edges only when `changed` is `true`. It examines each block's destinations once, even when the loop returns to `bb1` or two paths meet at `bb4`.

```sh
cargo run --locked --bin cerune -- run examples/reachable_blocks.ceru
```

The last line is `("unreachable", 8)`. The `continue` in `bb5` jumps directly to `bb4`, leaving `bb8` unreachable from the entry block `bb0`.

## Arenas and typed IDs

In the v0.14.0 development build, `std:collections::arena` identifies an array element with an `Id<T>`. The type argument `T` is the element type and the field `index` is an `i64` array index. Use an `Id<Block>` for an array of `Block` values. If you pass that array and an `Id<i64>` to `arena::get`, the type checker reports conflicting types for `T`.

In [`block_arena.ceru`](https://github.com/Cerune-Lang/Cerune/blob/bd1904fef90ffecbeaacff77e5691db59c361159/examples/block_arena.ceru), the loop body needs a way back to the entry. The program puts a temporary `Pending` block at index 0, adds the body and the exit, then replaces the block at index 0 with `Test`.

| Index | Block | Action |
| --- | --- | --- |
| 0 (`head`) | `Test` | Go to 1 if `count` is less than 3, or to 2 when it reaches 3. |
| 1 (`body`) | `Count` | Print `count`, increment it by 1 and return to 0. |
| 2 (`exit`) | `Stop` | End the loop. |

The ID from `arena::next_id(borrow blocks)` uses the current array length as its index. With two blocks in the array, [reserving three slots](/en/reference/arrays/#appending-and-capacity) keeps the length at 2. At this point `exit.index` is 2, so `arena::contains(borrow blocks, exit)` returns `false`. Once `array_try_push` successfully appends `Stop`, the same check returns `true`. The entry and body still have indices 0 and 1.

Run the example from the [development checkout](/en/examples/preview/#run-the-development-compiler-from-source). It visits 0 → 1 → 0 → 1 → 0 → 1 → 0 → 2. Only block 1 prints `count`, so the output is `0`, `1`, then `2`.

```sh
cargo run --locked --bin cerune -- run examples/block_arena.ceru
```

`arena::id_at(borrow blocks, 2)` returns the exit ID in `Some`. Calling `arena::get(borrow blocks, exit)` returns a copy of `Stop` in `Some`. Both return `None` for an out-of-range index.

Each [slice](/en/reference/arrays/#slices-and-read-only-borrowing) starts at index 0, so index 0 in `blocks[1 .. 3]` refers to `Count`. If several arrays have the same element type, keep track of which array and range each ID came from.

### File IDs and traversal depth

Suppose `station` imports `tide` and `tower`. Both files occur at depth 1. Their file IDs are 1 and 2 respectively. The depth selects **where to write** in the stack of pending files. The file ID determines **what to store** there.

```cerune title="file_ids.ceru"
import "std:collections::arena" as arena;
import "std:option" as opt;

type File {
    name: string
}

fn main() -> void {
    files: = [File { name: "station" }, File { name: "tide" }, File { name: "tower" }];
    entry: = arena::Id::<File> { index: 0 };
    mut stack: = [entry, entry];
    depth: = 1;
    opt::Option::<arena::Id<File>>::Some { value: tower } = arena::id_at(borrow files, 2) else {
        return;
    };
    stack[depth] = tower;
    print(files[stack[depth].index].name);
}
```

```sh
cargo run --locked --bin cerune -- run file_ids.ceru
```

```text
tower
```

Try changing the right-hand side of `stack[depth] = tower;` to `depth`. Each slot holds an `Id<File>`, so the type checker points to the integer on the right. Now restore the assignment and change the second argument of `arena::id_at` to 1. The file changes to `tide` at the same depth. This example comes from an [experiment with a compiler's import traversal](https://github.com/Cerune-Lang/Cerune/blob/bd1904fef90ffecbeaacff77e5691db59c361159/experiments/timing/arena.en.md#file-ids-and-traversal-depth).
