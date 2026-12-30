---
title: Linear search in arrays
description: Search stock with a loop, recursion and a closure. Compare the order of checks and see where each search stops.
---

A **linear search** checks the elements of an array one at a time. To find the first match, start at the beginning and stop as soon as an element meets the condition. Here the result has type `Option<i64>`. A match gives `Some` containing the index. Reaching the end without a match gives `None`.

We will implement the same search using a loop, recursion and a library function that takes a closure. Five shelves hold `[6, 3, 2, 5, 1]` items. Starting at shelf 0, find the first shelf with **fewer** items than the limit.

Use the [published Cerune v0.13.0 compiler](/en/guide/getting-started/). Save any one program under the filename shown above its code. In that directory, run the command just below the program. Each program tries limits of 3, 2 and 1 and prints the same three lines.

```text
Some{value: 2}
Some{value: 4}
None{}
```

With a limit of 3, skip shelf 1 because it holds exactly 3 items. Shelf 2 has only 2, so the search stops there. With a limit of 2, the first match is shelf 4. Every shelf holds at least one item, so the last search returns `None{}`.

## Loops and early returns

In an imperative implementation, a `for` loop specifies the order of the checks and `return` marks where to stop. The loop borrows the array with `borrow` and gives you both the shelf number `i` and the item count `count`.

```cerune title="loop.ceru"
import "std:option" as opt;

fn first_low(borrow stock: [i64], limit: i64) -> opt::Option<i64> {
    for (i:, count: in borrow stock) {
        if count < limit {
            return opt::Option::<i64>::Some { value: i };
        }
    }
    return opt::Option::<i64>::None {};
}

stock: = [6, 3, 2, 5, 1];
for (limit: in [3, 2, 1]) {
    print(first_low(borrow stock, limit));
}
```

```sh
cerune run loop.ceru
```

On the first match, the `return` inside `if` gives the index. If the loop finishes, the function returns `None`. To log each shelf you visit, add `print(i);` just before the `if`. The first search will print `0`, `1` and `2`.

## Recursion and base cases in an if expression

A recursive function calls itself to continue the search. The [`if` expression](/en/reference/control-flow/) tests conditions in order and evaluates only the selected branch. In this example, two cases end the recursion. Either the search has checked every element or it has found a match.

```cerune title="recursive.ceru"
import "std:option" as opt;

fn find(borrow stock: [i64], limit: i64, i: i64) -> opt::Option<i64> {
    return if i == array_len(stock) {
        opt::Option::<i64>::None {}
    } else if stock[i] < limit {
        opt::Option::<i64>::Some { value: i }
    } else {
        find(borrow stock, limit, i + 1)
    };
}

stock: = [6, 3, 2, 5, 1];
for (limit: in [3, 2, 1]) {
    print(find(borrow stock, limit, 0));
}
```

```sh
cerune run recursive.ceru
```

The parameter `i` names the next shelf to check. Testing `i == array_len(stock)` before reading `stock[i]` lets the function return `None` after the last shelf. To move on, the function calls itself with `i + 1`. Each step adds a [function call](/en/reference/functions/) to the stack. For long arrays, use a loop or the search function below.

## Closures and predicates

A **predicate** is a function that returns a Boolean indicating whether a value meets a condition. A [closure](/en/reference/functions/) can store the limit for the predicate to use. The standard library function `position_if` applies the predicate to successive elements and returns `Some` containing the first index where the predicate gives `true`.

```cerune title="search.ceru"
import "std:collections::search" as search;

fn below(limit: i64) -> fn(i64) -> bool {
    return fn [limit: i64](count: i64) -> bool {
        return count < limit;
    };
}

stock: = [6, 3, 2, 5, 1];
for (limit: in [3, 2, 1]) {
    print(search::position_if(borrow stock, below(limit)));
}
```

```sh
cerune run search.ceru
```

`below(3)` returns a function that captures the limit `3` in `[limit: i64]`. This function returns `false` for `6` and `3`, then `true` for `2`. The first search therefore returns `Some{value: 2}`.

### Choosing which matching indices to return

`position_if` starts at the beginning and `rposition_if` starts at the end. `positions_if` collects all matching indices in input order. With a limit of 3, shelves 2 and 4 qualify. Keep `below(limit)` in `search.ceru` and change the search function.

| Shelves | Function to call | First line |
| --- | --- | --- |
| First | `search::position_if` | `Some{value: 2}` |
| Last | `search::rposition_if` | `Some{value: 4}` |
| All | `select::positions_if` | `[2, 4]` |

For every match, also change the first line to `import "std:collections::select" as select;`. The [timetable search](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/matching_rows.ceru) uses the same approach to collect matching rows.

To test an empty array, initialize `stock` with `array_repeat::<i64>(0, 0)`. Searching for the first or last match returns `None{}` and a search for all matches returns `[]`.

## Order and number of checks

Printing each value inside the predicate reveals which elements the search visits and how often. Does the number of shelves visited change when you lower the limit from 2 to 1? Start with the three original programs and add this function below the `import` in each file.

```cerune
fn needs_stock(count: i64, limit: i64) -> bool {
    print(count);
    return count < limit;
}
```

Change the comparison below the new function as shown, then run each program again.

| File | Original comparison | Replacement |
| --- | --- | --- |
| `loop.ceru` and `search.ceru` | `count < limit` | `needs_stock(count, limit)` |
| `recursive.ceru` | `stock[i] < limit` | `needs_stock(stock[i], limit)` |

All three programs print each item count they check, one per line. With a limit of 3, they stop after `6`, `3`, `2`. With limits of 2 and 1, both searches visit every shelf in order, printing `6`, `3`, `2`, `5`, `1`. The last shelf holds one item. That is below 2, so the search returns `Some{value: 4}`. It equals 1, so the final search returns `None{}`.

## Declaration formatting and type inference

`let` marks the start of a declaration and `infer` indicates an inferred type. In `cerune fmt`, `show` adds the selected word and `hide` removes it. Both commands below preview the edits to `search.ceru` and leave the original file intact.

```sh
cerune fmt search.ceru --let show --infer show
cerune fmt search.ceru --let hide --infer hide
```

The first preview shows `let stock: infer = [6, 3, 2, 5, 1];` and the second shows `stock: = [6, 3, 2, 5, 1];`. Both [declarations](/en/reference/variables/) give `stock` the type `[i64; 5]` and the same search results.

[Find the first reading above a limit](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/first_alert.ceru) · [Standard library search functions](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/standard-library.en.md) · [Handle missing values](/en/reference/results/)
