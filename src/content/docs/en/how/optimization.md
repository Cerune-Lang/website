---
title: Optimization and preserving meaning
description: Compare a folded constant and a division that must still stop at the same expression.
---

## The general idea

Suppose the unit price consists of 1 for materials and 2 for labor. The number of units can change, but `1 + 2` always gives `3`. A compiler can compute this value ahead of time and replace the expression with the result. This is **constant folding**. The [LLVM tutorial](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl04.html#trivial-constant-folding) shows another example.

An optimization must preserve the behavior the language promises. For a program that prints prices, useful checks include the values printed, their order and what happens if a calculation fails.

## Read one changed line in Cerune

In the previous example, replace the unit price `3` with `(1 + 2)` and save the result as `fold.ceru`. The excerpts use Cerune v0.13.0 and LF line endings.

```cerune title="fold.ceru"
fn price(units: i64) -> i64 {
    return 2 + units * (1 + 2);
}

print(price(4));
```

```sh
cerune emit-mir fold.ceru --ssa
cerune emit-mir fold.ceru --ssa --pass ssa-const-fold-v1
```

Find `mir-i4` in the `ssa` section of each listing. The first command shows this instruction.

```text
      mir-i4 v5 = binary.Add v3, v4 ; hir=#5 source=0 bytes=53..60
```

In the second listing the pass selected with `--pass` has computed the constant.

```text
      mir-i4 v5 = 3 ; hir=#5 source=0 bytes=53..60
```

The value assigned to `v5` stays the same. So do `hir=#5` and `bytes=53..60`, which lead back to the source expression. Both listings include the original instructions near the top in `original-mir`.

## Compare the output and the point of failure

```sh
cerune run-mir fold.ceru --ssa
cerune run-mir fold.ceru --ssa --pass ssa-const-fold-v1
```

Both commands print `14`. Now change `(1 + 2)` to `(1 / 0)`.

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

[The pass implementation](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/src/mir/ssa/fold.rs#L114-L183) keeps arithmetic that would fail as an instruction. The program stops only if execution reaches it. This matters when a branch can skip the instruction.

To check this, replace the body of the function in `fail.ceru` with these four lines and run the same two commands.

```cerune
    if units == 0 {
        return 1 / 0;
    }
    return 2 + units * 3;
```

With `price(4)`, both commands print `14`. Change the call to `price(0)` and both runs stop inside the branch.

We have checked which instructions changed and what stayed observable at runtime. To find out whether it runs faster, measure the time using the same input and execution conditions.

Next, use [code generation](/en/how/code-generation/) to compare assembly for two targets using the original `price.ceru`.
