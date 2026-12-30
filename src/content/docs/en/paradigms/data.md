---
title: Data-oriented programming and declarative queries
description: Choose a data layout and an order of access, select the same rows with arrays and SQL, and compare when to compute totals and how to look them up.
sidebar:
  label: Data and queries
---

**Data-oriented programming** starts with which values you use, in what order and how often. When you need several fields of one item at a time, a record keeps them together. When you scan one field across all items, a column puts those values together.

A **declarative query** describes the fields, conditions and result order you want. SQL is a domain-specific language (DSL) designed for tasks such as querying a database. You describe the result in SQL and leave the database to choose how to search the rows.

## Matching columns and selecting rows

We want to print the IDs of parcels over 500 g in arrival order. We can scan all the weights and read IDs only for matching parcels. Store IDs and weights in two arrays so the same index in each refers to the same parcel.

| Index | Parcel ID `ids` | Weight `weights` in grams |
| --- | --- | --- |
| 0 | 42 | 500 |
| 1 | 23 | 550 |
| 2 | 71 | 700 |
| 3 | 88 | 480 |
| 4 | 15 | 550 |

Two parcels weigh 550 g. The one at index 1 has ID 23 and the one at index 4 has ID 15. In Cerune v0.13.0, [`positions_if`](/en/reference/collections/) takes the weight column and a predicate. It tests each element once, from the start, and returns the matching indices in order.

```cerune title="style_columns.ceru"
import "std:collections::select" as select;

fn heavy(grams: i64) -> bool {
    return grams > 500;
}

ids: = [42, 23, 71, 88, 15];
weights: = [500, 550, 700, 480, 550];
rows: = select::positions_if(borrow weights, fn heavy);
print(rows);
print(array_len(rows));
for (i: i64 in borrow rows) {
    print(ids[i]);
}
```

```sh
cerune run style_columns.ceru
```

```text
[1, 2, 4]
3
23
71
15
```

The first line lists the matching indices. The second line gives the count. The last three lines show the parcel IDs read from `ids`.

Writing `fn heavy` passes the predicate as a value. Cerune infers `T` in `positions_if<T>` as `i64` from the array elements and the parameter of `heavy`. To test product names, you could pass an array of strings and a function of type `fn(string) -> bool`.

## Sorting and indices within a slice

Sorting `weights` alone would break the link between IDs and weights. To print in order of weight, sort the indices by weight and use those indices to read both columns.

When you borrow a slice, its first element has index 0. Change `borrow weights` to `borrow weights[2 .. 5]`. The weights are 700, 480 and 550 g, with matches at `[0, 2]`. Change the ID lookup to `ids[i + 2]` to read the original indices 2 and 4 and print 71 and 15.

## SQL selection and result order

Query the same five rows with SQLite. The `WITH` clause creates a table for this query, with the original index of each row in `pos`.

```sql
WITH parcels(pos, id, grams) AS (
    VALUES (0, 42, 500), (1, 23, 550), (2, 71, 700),
           (3, 88, 480), (4, 15, 550)
)
SELECT id FROM parcels WHERE grams > 500 ORDER BY pos;
```

The `WHERE` clause sets the weight test. Ordering by `pos` reproduces the arrival order because each row has a unique position. The result is 23, 71 and 15, just as in the array example. Replace the last line with `SELECT COUNT(*) FROM parcels WHERE grams > 500;` to get the count, 3.

To use SQLite from Cerune, see the [table name query](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/sqlite/app/table_count.ceru) for an example of passing SQL and arguments to `std:db`.

## When to aggregate and how to search

If you look up a key repeatedly, you can update a total as records arrive or compute it from the matching rows at lookup time. Consider the number of stock movements and the net change for each warehouse.

- With [arrays in v0.13.0](/en/reference/collections/#binary-search-and-matching-ranges), binary search on sorted warehouse IDs finds a range of rows. Warehouse 12 has changes of `2` and `-2`, giving two records and a net change of zero.
- With [maps and sets in the development build](/en/reference/development/#maps-and-sets), a `Map` can update the count and total on each movement. Looking up ID 12 returns `Some` containing `(2, 0)`. ID 11 has no records and returns `None`. For membership alone, a `Set` stores each ID once.

The [development VM measurements in #671](https://github.com/Cerune-Lang/Cerune/issues/671#issuecomment-8232774377) timed building each collection from sorted rows and then performing four lookups. The table shows medians of ten runs after three warmups per method on Windows x64.

| Warehouses and rows | Method | Build from all rows (ms) | Four lookups (ms) |
| --- | --- | ---: | ---: |
| 3 warehouses, 6 rows | Arrays | 0.042 | 0.247 |
| 3 warehouses, 6 rows | Map | 0.552 | 0.137 |
| 12 warehouses, 15 rows | Arrays | 0.095 | 0.275 |
| 12 warehouses, 15 rows | Map | 2.162 | 0.237 |
| 48 warehouses, 51 rows | Arrays | 0.303 | 0.341 |
| 48 warehouses, 51 rows | Map | 21.131 | 0.637 |

The map in this build copies the result of each update and scans IDs from the start on lookup. With three warehouses, reading the saved totals from the map was faster. With 48 warehouses, searching the arrays was faster. For a missing ID, the map checks all 48 entries. Binary search on the array roughly halves the remaining candidates at each comparison. When choosing a method, check the input order, the number of rows per key and how often you update and search your own data.
