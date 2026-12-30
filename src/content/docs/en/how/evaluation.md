---
title: Evaluation order and short-circuiting
description: Use the order of function calls to explore operator precedence, operand evaluation and the conditions for evaluating the right side of a logical operator.
---

## How it works

To **evaluate** an expression, an implementation reads variables, calls functions and performs operations to produce a value. An expression that an operator acts on is called an **operand**. Two rules matter for `2 + units * 3`.

| Rule | What it determines |
| --- | --- |
| Operator precedence | When `*` has higher precedence than `+`, the right operand of the addition is `units * 3`. |
| Evaluation order | Which operand of the addition to evaluate first, `2` or `units * 3`. |

The addition needs the product. When should the program obtain the value of the left operand? Languages can give different guarantees. For example, the [Python language reference](https://docs.python.org/3/reference/expressions.html#evaluation-order) specifies left-to-right evaluation of expressions.

## Expression evaluation in Cerune

```cerune title="price.ceru"
fn price(units: i64) -> i64 {
    return 2 + units * 3;
}

print(price(4));
```

Cerune v0.13.0 evaluates the left operand of an arithmetic operator first. In the call `price(4)`, `units` has the value `4`.

| Step | Expression | Result |
| --- | --- | --- |
| 1 | Left operand of the addition, `2` | `2` |
| 2 | Left and right operands of the multiplication, `units` and `3` | `4`, then `3` |
| 3 | `units * 3` | `4 × 3 = 12` |
| 4 | `2 + units * 3` | `2 + 12 = 14` |

### Function calls and their output

If evaluation starts on the left, the program will need `2`, `4` and `3` in that order. The function `mark` prints its argument and returns it unchanged, so we can see the order of calls.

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

Both commands print these five lines.

```text
2
4
3
14
false
```

The first three lines show the order of calls to `mark`. Once the multiplication and then the addition finish, the outer `print` displays `14`.

### Short-circuit evaluation

Why is `9` missing? If the left operand of `&&` is `false`, the whole expression is `false`. If the left operand of `||` is `true`, the whole expression is `true`. **Short-circuit evaluation** skips the right operand when the left operand determines the result.

Change `false` on the last line to `true`. Now the program needs the value of the right operand. It calls `mark(9)`, so the output ends with `9` and `true` on successive lines.

In Cerune’s IR executor, see [the order of operand evaluation](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/ir_executor/machine.rs#L744-L754) and [the conditions for evaluating the right operand](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/ir_executor/machine.rs#L489-L509).

[Three inventory searches on v0.13.0](/en/examples/recipes/#order-and-number-of-checks) print the numbers of the shelves they visit. In the [parcel example for the v0.14.0 development build](/en/reference/development/#filtering-and-short-circuiting-with-predicates), predict how many times `any` and `all` will each call the predicate. Add `print(grams);` inside the function to check.

Next, follow the front end as it reads the program, starting with how [lexical analysis](/en/how/lexing/) recognizes the name `units`.
