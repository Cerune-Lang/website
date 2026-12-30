---
title: Compare runs before and after formatting
description: Use cerune fmt to edit declarations and conditions. Check a second formatting pass, the order of function calls and where division by zero stops the program.
---

Use `cerune fmt` from [the v0.13.0 release](/en/guide/getting-started/) to add `let` and `infer` to a declaration. Keep the original file so you can compare which calls run and in what order for the same input.

## Print each weight as the program reads it

Check parcels in pairs and print `both` if both parcels weigh more than 500 g. The `weigh` function prints the weight it receives, then returns it. The program has four calls to `weigh`. Which weights do you expect to see?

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

For the first pair, 550 g passes the test, so the program checks 500 g too. That parcel weighs exactly the limit, so the pair falls short of the test for `both`.

For the next pair, 480 g settles the result. With `false` on the left of `&&`, the program skips `weigh(700)` on the right and proceeds to `done`. This is [short-circuit evaluation](/en/how/evaluation/).

## Preview the edits and save a copy

Standalone `fmt` uses the options on the command line. Start by previewing the formatted code.

```sh
cerune fmt syntax_order.ceru --let show --infer show
```

`limit: = 500;` becomes `let limit: infer = 500;`. The `weigh` parameter `grams: i64` and the `&&` operators in the conditions stay as written.

Give `-o` a new filename to save a copy. Then use `--check` on that file to see whether another pass with the same options would change anything.

```sh
cerune fmt syntax_order.ceru --let show --infer show -o syntax_words.ceru
cerune fmt syntax_words.ceru --let show --infer show --check
cerune check syntax_words.ceru
cerune run syntax_words.ceru
```

- `fmt --check` exits with code 0 and prints nothing when the file matches. If the text differs, it reports `needs formatting` and exits with code 1. Getting the same text after every pass from the first one onward is called idempotence.
- `cerune check` also checks names and types. Here it prints `OK syntax_words.ceru`.
- `cerune run` prints `550`, `500`, `480` and `done` in that order. The program checks the weights in the same order as before and still skips 700 g.

Use `--write` in place of `-o syntax_words.ceru` to update the input file directly. Use [`project fmt`](/en/syntax/projects/) to apply the settings in `Cerune.toml`.

## Find the expression that stopped the program

Try calculating an average parcel weight with the parcel count deliberately set to zero. Keep all the statements on one line so you can see how their positions change.

```cerune title="syntax_stop.ceru"
count: = 0; print(550); print(550 / count); print("done");
```

Create the formatted copy, then issue the two `run` commands one at a time. Both runs stop at a division by zero.

```sh
cerune fmt syntax_stop.ceru --let show --infer show -o syntax_stopped.ceru
cerune run syntax_stop.ceru
cerune run syntax_stopped.ceru
```

| File | Output before the stop | Location of `division-by-zero` |
| --- | --- | --- |
| `syntax_stop.ceru` | `550` | Line 1, column 31 |
| `syntax_stopped.ceru` | `550` | Line 3, column 7 |

Both locations point to the start of `550 / count`. Formatting puts each statement on its own line, so the division now follows `print(` on line 3. Both runs stop at the same calculation before reaching `print("done");`. You can also [trace a stopped expression](/en/cli/trace/) using a record of the run.

## Change indentation and parentheses in the development build

[Set up the v0.14.0 development build](/en/examples/preview/#run-the-development-compiler-from-source) and place the original `syntax_order.ceru` next to `Cargo.toml`. This time, keep the declaration as written, indent the blocks and put parentheses around the entire condition.

```sh
cargo run --locked --bin cerune -- fmt syntax_order.ceru --blocks indent --conditions parenthesized -o syntax_checks.ceru
cargo run --locked --bin cerune -- fmt syntax_checks.ceru --blocks indent --conditions parenthesized --check
cargo run --locked --bin cerune -- run syntax_checks.ceru
```

The first branch now starts with `if (weigh(550) > limit && weigh(500) > limit):`. The check exits with code 0 and the program prints the same four lines.

Preview the result of restoring braces and removing optional parentheses around each condition.

```sh
cargo run --locked --bin cerune -- fmt syntax_checks.ceru --blocks braces --conditions bare
```

The parentheses in calls such as `weigh(550)` stay in place. You can also change the parentheses around the condition in [an `if` expression that selects a value](/en/reference/development/#choose-parentheses-for-conditions). The braces around the values in each branch stay in place even with `--blocks indent`.

## Match project settings to command options

The table pairs values in the `[syntax]` section of `Cerune.toml` with standalone `fmt` options. The v0.13.0 release supports `let` and `infer`. The v0.14.0 development build adds `blocks` and `conditions`.

| Setting | `[syntax]` value | Standalone formatter option |
| --- | --- | --- |
| `let` or `infer` | `optional` (default) | `--let preserve` or `--infer preserve` |
| `let` or `infer` | `required` | `--let show` or `--infer show` |
| `let` or `infer` | `forbidden` | `--let hide` or `--infer hide` |
| `blocks` | `either` (default) | `--blocks preserve` |
| `blocks` | `braces` | `--blocks braces` |
| `blocks` | `indent` | `--blocks indent` |
| `conditions` | `either` (default) | `--conditions preserve` |
| `conditions` | `parenthesized` | `--conditions parenthesized` |
| `conditions` | `bare` | `--conditions bare` |

`optional` and `either` accept both forms. Their formatter equivalent, `preserve`, adjusts whitespace and line breaks while keeping the spelling you chose for each declaration, block or condition.

For example, `let = "required"` and `infer = "forbidden"` correspond to `--let show --infer hide`. [Try combinations of the four settings](/en/syntax/playground/) to compare the configuration, command and formatted code together.
