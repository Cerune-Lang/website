---
title: Optimization and preserving meaning
description: See how constant folding reduces the work a program does at runtime and compare each branch’s output and error conditions before and after optimization.
---

## How it works

During [optimization](/en/internals/components/#optimization), a compiler rewrites a program to improve performance or reduce memory use while preserving the behavior the language specifies. If the value of an expression is known at compile time, the compiler can evaluate it and replace it with the result. This technique is called **constant folding**. The [LLVM tutorial](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl04.html#trivial-constant-folding) shows how it works.

Suppose the unit price includes 1 for materials and 2 for labor. The compiler can replace `1 + 2` with `3` regardless of the quantity ordered.

Now imagine adding a fee calculation to the [discount branch](/en/how/flow/) that runs only for discounted orders. If that calculation can fail, moving it ahead of the test could make full-price orders fail too. To check that a transformation preserves meaning, compare what each path prints and where execution stops.

## SSA and constant folding in Cerune

Return to the original [`price.ceru`](/en/how/ir/), before the discount. Replace the unit price `3` with `(1 + 2)` and save the result as `fold.ceru`. The excerpts use Cerune v0.13.0 and LF line endings.

```cerune title="fold.ceru"
fn price(units: i64) -> i64 {
    return 2 + units * (1 + 2);
}

print(price(4));
```

A **pass** is a step in which the compiler analyzes or transforms a program. The first command shows the result of conversion to SSA. The second adds a constant folding pass.

```sh
cerune emit-mir fold.ceru --ssa
cerune emit-mir fold.ceru --ssa --pass ssa-const-fold-v1
```

Look for `mir-i4` in the `ssa` section of both listings. Before folding, it adds the cost of materials, 1 in `v3`, to the cost of labor, 2 in `v4`.

```text
      mir-i4 v5 = binary.Add v3, v4 ; hir=#5 source=0 bytes=53..60
```

After folding, the same `v5` gets the unit price of 3 directly.

```text
      mir-i4 v5 = 3 ; hir=#5 source=0 bytes=53..60
```

Both instructions retain `hir=#5` and `bytes=53..60`, which lead back to the source expression. You can also find the original instruction under `original-mir` near the top of each listing.

The pass [tracks constants within each basic block](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/mir/ssa/fold.rs#L114-L183) and looks for operations where both inputs are known. The next instruction, `mir-i5`, multiplies the price by `units`. The caller supplies that quantity, so the block alone cannot determine it. The `binary.Multiply` instruction stays in place.

## Output and failure locations

```sh
cerune run-mir fold.ceru --ssa
cerune run-mir fold.ceru --ssa --pass ssa-const-fold-v1
```

Both commands print `14`. Change `(1 + 2)` in `fold.ceru` to `(1 / 0)` and save the result as `fail.ceru`.

```cerune title="fail.ceru"
fn price(units: i64) -> i64 {
    return 2 + units * (1 / 0);
}

print(price(4));
```

```sh
cerune run-mir fail.ceru --ssa --diagnostic-format runtime-v1
cerune run-mir fail.ceru --ssa --pass ssa-const-fold-v1 --diagnostic-format runtime-v1
```

Both runs stop before `print` receives a value. Each writes the same line to standard error.

```text
cerune: runtime-v1 code=division-by-zero node=5 bytes=53..60
```

Here, `node=5` identifies the expression and `bytes=53..60` locates `(1 / 0)`.

Run `cerune emit-mir fail.ceru --ssa --pass ssa-const-fold-v1` and look for `binary.Divide` in the `ssa` section. Division falls outside [the operations this pass handles](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/mir/ssa/fold.rs#L208-L222), so the instruction stays in the listing even with a divisor of 1.

Even an operation on the list, such as addition, can remain in the program. Try replacing `(1 / 0)` in `fail.ceru` with `(9223372036854775807 + 1)`. The sum exceeds the maximum value of `i64`. The pass [keeps the instruction that would overflow](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/mir/ssa/fold.rs#L158-L166), so execution stops at that expression. Run the two `run-mir` commands again to see `code=integer-overflow node=5 bytes=53..78` in both diagnostics.

## Branches and runtime errors

Replace the function body in `fail.ceru` with these four lines and repeat both `run-mir` commands. Change the call on the last line from `price(4)` to `price(0)` and repeat.

```cerune
    if units == 0 {
        return 1 / 0;
    }
    return 2 + units * 3;
```

| Call | Path | Result in both runs |
| --- | --- | --- |
| `price(4)` | The condition is false. Execution reaches the final `return`. | Prints `14`. |
| `price(0)` | The condition is true. Execution reaches the division inside the `if`. | Stops with `code=division-by-zero node=5 bytes=65..70`. |

The division instruction is present for both inputs. Only `price(0)` reaches it and stops. We have checked which calculation was eliminated and whether the output and failure locations stayed the same. To compare timings, keep the inputs and conditions the same. The [inventory benchmark](/en/paradigms/overview/#compilation-and-execution-time) measures the cost of pre-execution checks alongside the number of instructions removed.

Next, use [code generation](/en/how/code-generation/) to compare assembly for two targets using the original `price.ceru`.
