---
title: Evaluation order and short-circuiting
description: If multiplication binds more tightly, which function runs first? Follow both values and printed output.
---

## The general idea

To **evaluate** an expression, a program may read variables, call functions and perform arithmetic to obtain a value. It may also print something along the way. In that case the order of evaluation can change what you see.

[Operator precedence](/en/how/parsing/) tells us that the right operand of `+` in `2 + units * 3` is `units * 3`. Does the program read the `2` before or after that multiplication? That question concerns **evaluation order**. For example, the [Python language reference](https://docs.python.org/3/reference/expressions.html#evaluation-order) specifies left-to-right evaluation of expressions. Check which order your language guarantees.

## Calculate the price in Cerune

```cerune title="price.ceru"
fn price(units: i64) -> i64 {
    return 2 + units * 3;
}

print(price(4));
```

Inside `price(4)`, `units` has the value `4`. Cerune v0.13.0 reads the left operand of `+` first and keeps it while evaluating the right operand.

| Part evaluated | Value obtained | Next action |
| --- | --- | --- |
| `2` | `2` | Evaluate the right operand of `+` |
| `units`, then `3` | `4`, then `3` | Multiply the two values |
| `units * 3` | `12` | Add the saved `2` |
| `2 + units * 3` | `14` | Return the value to the caller for `print` |

## Make the order visible

The function `mark` prints each value and returns it unchanged. Save this as `order.ceru` and predict which number you will see first.

```cerune title="order.ceru"
fn mark(n: i64) -> i64 {
    print(n);
    return n;
}

print(mark(2) + mark(4) * mark(3));
print(false && mark(9) == 9);
```

```sh
cerune run order.ceru
cerune run-vm order.ceru
```

Each command prints the following five lines.

```text
2
4
3
14
false
```

1. The first three lines come from `mark`. The program calls `mark(2)`, then `mark(4)`, then `mark(3)`.
2. It multiplies before adding. The outer `print` displays `14`.
3. The left operand `false` already determines the result of `&&`, so the program skips `mark(9)`. This is **short-circuit evaluation**. Change the left operand to `true` and the output ends with two lines, `9` and `true`.

In Cerune's IR executor, see [how it selects operands](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/ir_executor/machine.rs#L744-L754) and [when it skips the right operand of `&&` or `||`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/ir_executor/machine.rs#L489-L509).

Use the same technique as `mark` to see which shelves [three inventory searches on v0.13.0](/en/examples/recipes/#trace-the-order-of-checks-in-all-three-searches) visit. In the [parcel example for the v0.14.0 development build](/en/reference/development/#select-parcels-by-weight), predict how many times `any` and `all` will each call the predicate for five parcels. Add `print(grams);` to check your prediction.

Next, follow the price calculation into its [intermediate representations](/en/how/ir/).
