---
title: Control Flow
description: Follow if statements and expressions, while, for, break, continue, defer and match in Cerune.
---

Cerune uses `if` for conditional execution, `while` and `for` for loops, and `match` to branch on sum types (`enum`).

## Conditional statements (if / else)

An `if` statement uses a `bool` condition to choose which statements to run. An `else if` chain tests conditions in order and runs the first matching branch. The final `else` is optional.

```cerune
value: i64 = 7;
if value < 10 {
    print(value);
} else {
    print(10);
}
```

## Choose a value with an if expression

Divide the cards among the players. When there are no players, report zero cards per player.

```cerune title="share.ceru"
fn share(cards: i64, players: i64) -> i64 {
    return if players > 0 { cards / players } else { 0 };
}

print(share(12, 3));
print(share(12, 0));
```

The program prints `4` for three players and `0` for zero players. In an `if` expression, write one expression per branch and include a final `else`. The compiler checks that every branch yields the same type. At runtime only the selected branch runs, so zero players means the program skips the division.

The [quotient and remainder example](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/value_selection.ceru) calls a function in the selected branch and returns both values in a named product.

## While loops

`while` evaluates its `bool` condition before every iteration. If the initial condition is `false`, the loop body does not execute.

```cerune
mut count: i64 = 0;
while count < 3 {
    print(count);
    count = count + 1;
}
```

## For loops

The standard `for` syntax requires an initializer, a continuation condition, and an update statement.

```cerune
mut total: i64 = 0;
for (mut i: i64 = 0; i < 3; i = i + 1) {
    total = total + i;
}
print(total); // 3
```

The initializer executes once, the continuation condition before each iteration, and the update after the body completes. Bindings declared by the initializer are scoped to the loop. The initializer can also reassign an existing `mut` binding.

## Array iteration (for … in)

Both fixed-length and dynamic arrays can be iterated in element order.

```cerune
values: [i64; 3] = [4, 7, 9];
for (index: i64, value: infer in values) {
    print(index);
    print(value);
}
```

Omit the index with `for (value: infer in values)`. The `in values` form copies the array once at loop entry and copies each element into its iteration binding. Even if the original changes, the loop visits the values it started with. Use `in borrow values` to read directly from the original array.

See [Arrays](/en/reference/arrays/) for array types and copy semantics.

## break and continue

- `break;` exits the innermost loop.
- `continue;` skips the remaining body of the current iteration.
- In `while`, `continue` proceeds to condition evaluation.
- In standard `for`, `continue` **runs the update statement before** checking the condition.
- In `for … in`, `continue` advances to the next element.

## Call a function on block exit with defer

`defer release(id);` saves the current value of `id` and calls `release` when the block exits. Use a `void` function with by-value arguments. The most recently registered call runs first.

Run the [two reservations example](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/scope_exit.ceru) from the [v0.13.0 source directory](/en/guide/getting-started/#repository-examples). The program registers a release only after a reservation succeeds.

```sh
cerune run examples/scope_exit.ceru
```

| Reservations | Release order | Caller prints |
| --- | --- | --- |
| Number 1 busy | None | `Err{error: 1}` |
| Number 2 busy | 1 | `Err{error: 2}` |
| Both successful | 2 → 1 | `Ok{value: 3}` |

An [early return with `?`](/en/reference/results/) also runs the registered calls before returning. A `break` or `continue` runs the calls for the blocks it exits. A runtime stop ends execution immediately, skipping any remaining calls. [Order of calls on block exit](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/scope-exit.en.md)

## Branching on sum types (match)

`match` selects behavior for an `enum` variant. Its subject is evaluated and copied once, and arms are considered in source order.

```cerune
enum Lookup { Found { text: string }, Missing }
value: Lookup = Lookup::Found { text: "result" };

match value {
    Lookup::Found { text: text } => { print(text); },
    Lookup::Missing {} => { print("missing"); },
}
```

`match` can be used as **either a statement or an expression**. Statement arms have the form `=> { statements... }`; expression arms use `=> expression`. For an expression, every arm must produce a compatible result type.

Use `Lookup` and `value` from the preceding example.

```cerune
label: string = match value {
    Lookup::Found { text: text } => text,
    Lookup::Missing {} => "missing",
};
```

An arm may include a `bool` guard with `if condition` after its pattern. A guard runs only when the variant matches. **Every variant requires an unguarded arm**. You can unpack a [tuple](/en/reference/tuples/) inside a field with a pattern such as `value: (key, text)`.

See [Enums and Match](/en/reference/enums-match/) for constructors, payload patterns, guards, exhaustiveness, and match expressions.

## Boolean conditions and scope

`&&` and `||` use short-circuit evaluation. When the left operand determines the result, the right operand is not evaluated.

```cerune
count: i64 = 0;
print(count != 0 && 12 / count > 2); // false
```

Each braced block creates a new scope. Bindings declared inside it are not visible outside it. See [Variables and Bindings](/en/reference/variables/) for details.

See [Operators](/en/reference/operators/) for short-circuit semantics and operator precedence.

## Examples and primary sources

- [conditional.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/conditional.ceru) — `if` / `else`
- [loop_control.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/loop_control.ceru) — `while`, `break`, and `continue`
- [array_iteration.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/array_iteration.ceru) — `for … in`
- [sum_lookup.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/sum_lookup.ceru) — `enum` and `match`
- [short_circuit.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/short_circuit.ceru) — `&&` and `||`

This page summarizes the specification. Consult the [language reference (primary source)](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.en.md) for exact evaluation order, match exhaustiveness, and branch constraints.
