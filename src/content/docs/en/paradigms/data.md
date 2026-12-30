---
title: Data-oriented programming and declarative queries
description: Select rows by weight, then read parcel IDs in arrival order. Query the same five rows with arrays and SQLite.
sidebar:
  label: Data and queries
---

Print the IDs of parcels over 500 g in arrival order. Two parcels weigh 550 g. How do you tell which label goes on which parcel? Keep each matching parcel's position.

## Group the values you read together

Data-oriented programming starts with how you use the data. Which values do you read most often, and in what order? When [packing one parcel](/en/paradigms/objects/), keeping its ID with its weight makes it easy to carry the ID over. Here we first check every weight, then read IDs only for the matches.

| Index | Parcel ID in `ids` | Grams in `weights` |
| --- | --- | --- |
| 0 | 42 | 500 |
| 1 | 23 | 550 |
| 2 | 71 | 700 |
| 3 | 88 | 480 |
| 4 | 15 | 550 |

Store the ID column in one array and the weight column in another. The same index refers to the same parcel in both arrays. The 550 g parcel at index 1 has ID 23, and the one at index 4 has ID 15.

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

In Cerune v0.13.0, [`positions_if`](/en/reference/collections/) tests each weight once, starting at the front. The first line shows the matching indices and the next line gives their count. The final three lines are parcel IDs read from `ids`.

`fn heavy` passes the test function as a value. Cerune infers the [type parameter](/en/reference/generics/) `T` in `positions_if<T>` as `i64` from the array elements and the argument of `heavy`. To search item names, for example, you could pass an array of strings and a function of type `fn(string) -> bool`.

Sorting just `weights` would pair weights with the wrong IDs. To print in weight order, [sort the indices](/en/reference/collections/) and use each index to read both arrays.

## Where do indices start for part of an array?

Change `borrow weights` to `borrow weights[2 .. 5]`. The weights are now 700, 480 and 550 g. The first item of the borrowed range has index zero, so the matching indices are `[0, 2]`. Change the expression in the last `print` to `ids[i + 2]` to read indices 2 and 4 in the original table. You'll get 71 and 15.

## Specify the rows and order in SQL

A declarative query describes what to select and the order you want it in. You can run this SQL directly in SQLite. The `WITH` clause defines a table for this query and records the original index as `pos` in each row.

```sql
WITH parcels(pos, id, grams) AS (
    VALUES (0, 42, 500), (1, 23, 550), (2, 71, 700),
           (3, 88, 480), (4, 15, 550)
)
SELECT id FROM parcels WHERE grams > 500 ORDER BY pos;
```

The `WHERE` clause specifies the weight test, and `ORDER BY pos` requests arrival order. SQLite chooses how to search the rows. The results are 23, 71 and 15, matching the last three lines of the Cerune example. Replace the final line with `SELECT COUNT(*) FROM parcels WHERE grams > 500;` to get just the count, 3.

When using [SQLite in Cerune](/en/reference/io/), see the [table name query](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/sqlite/app/table_count.ceru) for the SQL and parameters passed to `std:db`. For arrays, [compare the space needed to count matches and to keep their values](/en/paradigms/compare/).

## Look up stock movements by warehouse ID

You can use one index to read two columns of stock records too. In the [array example for v0.13.0](/en/reference/collections/#count-stock-movements-by-warehouse), the IDs are sorted. Find the rows for warehouse 12 and read the two changes, `2` and `-2`.

To update totals as goods arrive and leave, try [maps and sets in the development build](/en/reference/development/#look-up-stock-by-warehouse-id). A set lists ID 12 just once. A map lets you use 12 as a key to look up the row count and net change, `(2, 0)`.

How much time does a running total save at lookup? In a [batch of four lookups on the development VM](https://github.com/Cerune-Lang/Cerune/issues/671#issuecomment-8232774377), the map was faster with 3 warehouses. With 48 warehouses, the sorted arrays were faster.

Consider a warehouse with no records. The map in this build scans every ID in order, so a miss takes 48 comparisons for 48 warehouses. With IDs in sorted order, binary search narrows the range by roughly half at each comparison.
