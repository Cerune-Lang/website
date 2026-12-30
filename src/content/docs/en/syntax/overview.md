---
title: Choose a syntax profile
description: Count parcels over 500 g and see where let, infer, block indentation and parentheses around conditions apply.
---

You can start a counter with `mut count: = 0;` or `let mut count: infer = 0;`. Both declarations give you an integer that starts at `0` and can change as you count parcels. A syntax profile lets a project choose which of the spellings allowed by Cerune's grammar to use.

## Count parcels over 500 g

Run this program with [the v0.13.0 release](/en/guide/getting-started/). The loop borrows the [array](/en/reference/arrays/) with `borrow weights`. On each pass through `for`, `grams` holds the next weight. Each time the `if` condition holds, the loop adds one to `count`.

```cerune title="syntax_count.ceru"
weights: = [500, 550, 700, 480, 550];
mut count: = 0;
for (grams: in borrow weights) {
    if grams > 500 {
        count = count + 1;
    }
}
print(count);
```

```sh
cerune run syntax_count.ceru
```

```text
3
```

The first parcel weighs exactly 500 g, so the loop skips it. Both 550 g parcels count. Together with the 700 g parcel, that makes three.

## Choose the words in a declaration

Replace line 2 with any declaration in this table and run the program again. In v0.13.0 you can choose `let` and `infer` independently.

| Start of declaration | Omit `infer` | Write `infer` |
| --- | --- | --- |
| Omit `let` | `mut count: = 0;` | `mut count: infer = 0;` |
| Write `let` | `let mut count: = 0;` | `let mut count: infer = 0;` |

`let` marks the start of the declaration. After `:`, `infer` asks the compiler to work out the type. Omitting it gives the same type here, `i64`, inferred from the initial value `0`. When you name the type in `let mut count: i64 = 0;`, only the `let` setting applies.

All four declarations use `mut` so the loop can assign a new value to `count`. Try removing `mut` from line 2. The compiler points to `count` on line 5 and reports an assignment to an immutable variable. Put `mut` back before continuing.

The declaration of `grams` in the `for` loop also accepts `let` and `infer`. In that case the array elements determine the type.

## Choose how to write blocks and conditions

The [v0.14.0 development build](/en/examples/preview/#run-the-development-compiler-from-source) adds `blocks` and `conditions`. Here is the same loop with `let`, `infer`, indentation and parentheses. Save the file next to `Cargo.toml`.

```cerune title="syntax_indent.ceru"
let weights: infer = [500, 550, 700, 480, 550];
let mut count: infer = 0;
for (let grams: infer in borrow weights):
    if (grams > 500):
        count = count + 1;
print(count);
```

```sh
cargo run --locked --bin cerune -- run syntax_indent.ceru
```

```text
3
```

- `blocks` chooses between braces and indentation for the bodies of statements such as `for` and `if`. Here each header ends in `:` and each level adds four spaces of indentation. `print(count);` lines up with `for`, so it runs once after the loop.
- `conditions` controls parentheses around the whole condition in `if`, `else if` and `while`. Here they surround `grams > 500`. The parentheses in the `for` header and the call to `print(count)` stay in every profile.

[Try the four settings](/en/syntax/playground/) to compare `Cerune.toml` with the formatted code. Change just `blocks` first, then just `conditions`.

## What changes the count?

In the development example, move the final `print(count);` four spaces to the right so it lines up with `if`. It now runs inside the loop after each parcel, printing `0`, `1`, `2`, `2` and `3` on five lines. Move it back to the start of the line before the next experiment.

In either program, replace `grams > 500` with `grams >= 500`. The first parcel now counts too, so the result is `4`.

| What to explore | What to try with the parcels |
| --- | --- |
| [Types](/en/types/overview/) | Find out which values you can pass to a function that takes a weight. |
| [Ways to count](/en/paradigms/overview/) | [Compare memory use](/en/paradigms/compare/) for a loop that keeps a count and a function that collects heavy parcels in a new array. |
| Syntax profiles | [Check a project's spelling rules](/en/syntax/projects/) and [compare the order of evaluation before and after formatting](/en/syntax/formatting/). |
