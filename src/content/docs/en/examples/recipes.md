---
title: Three ways to search stock
description: Find the first shelf that needs restocking using a loop, a recursive if expression or a search function with a closure.
---

Five shelves hold `[6, 3, 2, 5, 1]` items. Starting at shelf 0, find the first shelf with **fewer** items than the limit.

Use the [published Cerune v0.13.0 compiler](/en/guide/getting-started/). Save any one program under the filename shown above its code. In that directory, run the command just below the program. Each program tries limits of 3, 2 and 1 and prints the same three lines.

```text
Some{value: 2}
Some{value: 4}
None{}
```

With a limit of 3, skip shelf 1 because it holds exactly 3 items. Shelf 2 has only 2, so the search stops there. With a limit of 2, the first match is shelf 4. Every shelf holds at least one item, so the last search returns `None{}`.

## Visit each shelf in a loop

In this imperative style, you specify the order in which to visit the shelves and when to stop.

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

The `for` loop gives you both the shelf number `i` and the item count `count`. A `return` ends the search at the first match. To log each shelf you visit, add `print(i);` just before the `if`. The first search will print `0`, `1` and `2`.

## Use recursion and an if expression

Each call checks one shelf. To move on, add one to the shelf number and call the same function again.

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

The parameter `i` names the next shelf to check. The [`if` expression](/en/reference/control-flow/) tests conditions in order and evaluates only the selected branch. Checking the length first lets the search return `None` before reading past the last shelf. Each step adds a [function call](/en/reference/functions/) to the stack. For long arrays, use a loop or the search function below.

## Pass a closure to a search function

A common technique in functional programming is to pass the test itself as a function. The standard library function `position_if` handles the iteration.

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

The [closure](/en/reference/functions/) saves the limit in `[limit: i64]` when you create it. The function returned by `below(3)` returns `true` for `2`. The library calls it on successive items until the first `true`, then returns that index in `Some`.

### Choose the first, last or every match

With a limit of 3, shelves 2 and 4 qualify. Keep the test returned by `below(limit)` in `search.ceru` and change the search function to choose which indices you get.

| Shelves | Function to call | First line |
| --- | --- | --- |
| First | `search::position_if` | `Some{value: 2}` |
| Last | `search::rposition_if` | `Some{value: 4}` |
| All | `select::positions_if` | `[2, 4]` |

For every match, also change the first line to `import "std:collections::select" as select;`. The [timetable search](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/matching_rows.ceru) uses the same approach to collect matching rows.

To try an empty store in any of the three programs, initialize `stock` with `array_repeat::<i64>(0, 0)`. The first-match search returns `None{}` and a search for all matches returns `[]`.

## Trace the order of checks in all three searches

Does the number of shelves visited change when you lower the limit from 2 to 1? Start with the three original programs and add this function below the `import` in each file.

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

## Preview declarations with and without let and infer

Run both commands on `search.ceru`. Each prints a preview and leaves the original file intact.

```sh
cerune fmt search.ceru --let show --infer show
cerune fmt search.ceru --let hide --infer hide
```

The first preview shows `let stock: infer = [6, 3, 2, 5, 1];` and the second shows `stock: = [6, 3, 2, 5, 1];`. Both [declarations](/en/reference/variables/) give `stock` the type `[i64; 5]` and the same search results.

[Find the first reading above a limit](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/first_alert.ceru) · [Standard library search functions](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/standard-library.en.md) · [Handle missing values](/en/reference/results/)
