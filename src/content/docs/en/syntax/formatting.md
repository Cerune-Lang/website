---
title: Source formatting and checks
description: Match cerune fmt options to syntax profile settings, check formatted source, and compare evaluation order and error locations before and after formatting.
---

**Formatting** makes declarations, spacing and line breaks consistent while preserving the meaning of the program. `cerune fmt` parses one file to locate declarations, conditions and function bodies before editing their spelling. You can use it before type checking.

## Syntax profiles and formatter options

The standalone `cerune fmt` command uses options supplied on the command line. The [project formatter](/en/syntax/projects/), `cerune project fmt`, reads the corresponding rules from `[syntax]` in `Cerune.toml`.

The v0.13.0 release lets you control `let` at the start of a declaration and `infer` for an inferred type independently.

| Value in `[syntax]` | Option for `let` | Option for `infer` | Result |
| --- | --- | --- | --- |
| `optional` (default) | `--let preserve` | `--infer preserve` | Keep each declaration’s original spelling |
| `required` | `--let show` | `--infer show` | Add the word where missing |
| `forbidden` | `--let hide` | `--infer hide` | Remove the word where present |

For example, `let = "required"` and `infer = "forbidden"` together correspond to `--let show --infer hide`. In `let: i64 = 1;`, the variable’s name is `let`. Applying `--let show` produces `let let: i64 = 1;`. The first `let` marks the declaration, and the second remains the variable’s name.

The v0.14.0 development build adds options for blocks, parentheses around whole conditions and the way a function returns a value.

| Setting | Value in `[syntax]` | Standalone option |
| --- | --- | --- |
| `blocks` | `either` (default) | `--blocks preserve` |
| `blocks` | `braces` | `--blocks braces` |
| `blocks` | `indent` | `--blocks indent` |
| `conditions` | `either` (default) | `--conditions preserve` |
| `conditions` | `parenthesized` | `--conditions parenthesized` |
| `conditions` | `bare` | `--conditions bare` |
| `function_bodies` | `either` (default) | `--function-bodies preserve` |
| `function_bodies` | `block` | `--function-bodies block` |
| `function_bodies` | `expression` | `--function-bodies expression` |

Supply each of the five options at most once. Each defaults to `preserve`. The formatter keeps the original forms while adjusting spaces around operators, line breaks and indentation. It uses four spaces per level and preserves the contents of strings and comments and the order of imports.

## Previewing, saving and checking edits

Supply a filename and the desired formatting options to preview the result on screen. Add one of the following options to save the result or check for differences.

| Option | Behavior |
| --- | --- |
| `-o <file>` | Save to the specified output file with standalone `fmt` |
| `--write` | Update the input file if the result differs |
| `--check` | Return exit code 0 for an exact match. On a difference, report `needs formatting` and return exit code 1. |

Adding `--check` to `fmt` compares the file with the proposed result and leaves the file intact. Use `cerune check` to check names and types. Formatting a file a second time with the same options produces the same result as the first pass. This property is called **idempotence**.

## Evaluation order and short-circuiting

Use the [v0.13.0 release](/en/guide/getting-started/) to check parcels in pairs. The program prints `both` only when both parcels weigh more than 500 g. The function `weigh` prints its argument and returns it, so the output reveals the order of calls.

```cerune title="syntax_order.ceru"
fn weigh(grams: i64) -> i64 {
    print(grams);
    return grams;
}

limit: = 500;
if weigh(550) > limit && weigh(500) > limit {
    print("both");
}
if weigh(480) > limit && weigh(700) > limit {
    print("both");
}
print("done");
```

```sh
cerune run syntax_order.ceru
```

```text
550
500
480
done
```

For the first pair, 550 g exceeds the limit, so the program also checks 500 g. That parcel weighs exactly the limit, making the whole condition false.

For the second pair, 480 g settles the result immediately. The left side of `&&` is `false`, so the program skips `weigh(700)` on the right and proceeds to `done`. This is [short-circuit evaluation](/en/how/evaluation/).

### Formatting a declaration and running the program again

Preview the formatted source.

```sh
cerune fmt syntax_order.ceru --let show --infer show
```

The declaration `limit: = 500;` becomes `let limit: infer = 500;`. The parameter `grams: i64` of `weigh` and the `&&` operators in the conditions stay in place.

Save the result as `syntax_words.ceru` and check its formatting with the same options. Then check the types and run the program.

```sh
cerune fmt syntax_order.ceru --let show --infer show -o syntax_words.ceru
cerune fmt syntax_words.ceru --let show --infer show --check
cerune check syntax_words.ceru
cerune run syntax_words.ceru
```

The formatting check exits with code 0 and prints nothing. `cerune check` prints `OK syntax_words.ceru`. Running the program prints `550`, `500`, `480` and `done` in order. The formatted program still skips the 700 g parcel.

## Runtime errors and source locations

Formatting can move an expression to a different line or column. To see how that affects a diagnostic, put all the statements on one line and set the parcel count to zero in a calculation of the average weight.

```cerune title="syntax_stop.ceru"
count: = 0; print(550); print(550 / count); print("done");
```

Save a formatted copy and issue the two `run` commands one at a time.

```sh
cerune fmt syntax_stop.ceru --let show --infer show -o syntax_stopped.ceru
cerune run syntax_stop.ceru
cerune run syntax_stopped.ceru
```

| File | Output before stopping | Location of `division-by-zero` |
| --- | --- | --- |
| `syntax_stop.ceru` | `550` | Line 1, column 31 |
| `syntax_stopped.ceru` | `550` | Line 3, column 7 |

Both locations point to the start of `550 / count`. Formatting puts each statement on its own line, so the division now follows `print(` on line 3. Both programs stop at the same calculation before reaching `print("done");`. An [execution trace](/en/cli/trace/) can also help you find the expression that stopped the program.

## Formatting blocks and conditions in the development build

[Set up the v0.14.0 development compiler](/en/examples/preview/#run-the-development-compiler-from-source) and place the original `syntax_order.ceru` next to `Cargo.toml`. This time, keep the declaration as written, indent the blocks and put parentheses around each whole condition.

```sh
cargo run --locked --bin cerune -- fmt syntax_order.ceru --blocks indent --conditions parenthesized -o syntax_checks.ceru
cargo run --locked --bin cerune -- fmt syntax_checks.ceru --blocks indent --conditions parenthesized --check
cargo run --locked --bin cerune -- run syntax_checks.ceru
```

The first branch now starts with `if (weigh(550) > limit && weigh(500) > limit):`. The formatting check returns exit code 0, and the program prints the same four lines.

Now preview the result with braces and without optional parentheses around whole conditions.

```sh
cargo run --locked --bin cerune -- fmt syntax_checks.ceru --blocks braces --conditions bare
```

The parentheses in calls such as `weigh(550)` stay in place. The [condition setting](/en/reference/development/#parentheses-around-conditions) also applies to an `if` expression that selects a value. The braces around each branch value remain even with `--blocks indent`.

## Change how a function returns a value

With the development compiler, copy `syntax_indent.ceru` from the [parcel counting example](/en/syntax/overview/#indentation-and-block-membership) to `syntax_weight.ceru`. Add the following function at the start and change the condition inside the loop from `if (grams > 500):` to `if (exceeds(grams)):`.

```cerune
fn exceeds(grams: i64) -> bool {
    return grams > 500;
}
```

Use `=>` for the function containing only a `return` statement and run the formatted program. The last command previews the same function with an indented `return` statement.

```sh
cargo run --locked --bin cerune -- fmt syntax_weight.ceru --function-bodies expression -o syntax_short.ceru
cargo run --locked --bin cerune -- run syntax_short.ceru
cargo run --locked --bin cerune -- fmt syntax_short.ceru --function-bodies block --blocks indent
```

The first line of `syntax_short.ceru` is `fn exceeds(grams: i64) -> bool => grams > 500;`. The same three parcels exceed 500 g, so the program prints `3`. The final preview starts with these two lines.

```cerune
fn exceeds(grams: i64) -> bool:
    return grams > 500;
```

When `--function-bodies block` expands `=>`, omitting `--blocks` or choosing `braces` creates a braced body. Using `--blocks` alone leaves `=>` intact. The earlier `weigh` function runs two statements, `print` and `return`, so it keeps a block even with `--function-bodies expression`.

## Syntax profiles and distinct formatting results

Each of the five `[syntax]` settings has three choices, giving 243 profiles. Several profiles can yield the same text. We formatted [`parcel_weights.ceru`](/en/paradigms/compare/#mapping-rows-and-computing-a-total) with `cerune project fmt` in the v0.14.0 development build and ran each result as a standalone program.

In this example, four choices each produce two forms. You can include or omit `let` and `infer` independently, use braces or indentation for blocks, and write `add` with `return` or `=>`. Every loop uses `for (...)`, so all three `conditions` settings keep the parentheses. That gives 2 × 2 × 2 × 2 = **16 distinct versions** of the source.

We ran all 243 profiles through HIR and checked each of the 16 versions with `cerune project fmt --check` and the MIR, SSA and VM executors. With `--array-heap-limit 112 --call-depth-limit 2`, every run printed `1650`, `[500, 550, 500]` and `1650` in order. With the call depth limit set to 1, each run printed the first `1650` and stopped at `invoke(apply, borrow items[index])`, where `map_rows` calls `weigh`.

## Line breaks in array literals

In the v0.14.0 development build, put a line break between `[` and the first element to format an array with one element per line. Both `cerune fmt` and `cerune project fmt` use that line break, so the five `[syntax]` settings stay the same. Preview `batches` in the [box weight example](/en/paradigms/compare/#weighing-boxes-by-row-and-by-column).

```sh
cargo run --locked --bin cerune -- fmt examples/parcel_columns.ceru
```

```cerune
batches: = [
    Batch { weights: array_copy([250, 250]) },
    Batch { weights: array_copy([550]) },
    Batch { weights: array_copy([250, 250]) },
];
```

The formatter checks each opening bracket independently. Each `Batch` in the outer array gets its own line. The inner `[250, 250]` stays on one line because the first `250` starts on the same line as `[`. Indexing expressions such as `weights[0]`, types such as `[i64]` and closure capture lists such as `[limit: i64]` keep their usual inline format.
