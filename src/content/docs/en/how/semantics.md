---
title: Language rules and program meaning
description: Change the quantity in an order and compare prices to see what syntax, static semantics and dynamic semantics specify.
---

## How it works

Three items cost 11 and four cost 14. When you add one item, where does the program keep the quantity and when does it update that value?

A language designer decides how to write a program and how to interpret it. The rules that give a program meaning are its **semantics**.

| Rules | Questions about the order |
| --- | --- |
| **Syntax** | Which sequences of symbols can express an assignment? |
| **Static semantics** | Which declaration does the name refer to? Does it allow reassignment? What type of value can it hold? |
| **Dynamic semantics** | Which quantity does the right side read? When does the new value take effect? In what order do the prices appear? |

**State** includes information that can change during execution, such as the values held in variables. A computation can produce a value and also change state or write output. These actions are **side effects**. Moving a print statement can change what the customer sees even if the final quantity stays the same.

## Assignment and output in Cerune

There is a fixed charge of 2 and each item costs 3. The variable `units` holds the quantity. The `mut` keyword allows the program to change it.

```cerune title="cart.ceru"
fn price(units: i64) -> i64 {
    return 2 + units * 3;
}

mut units: i64 = 3;
print(price(units));
units = units + 1;
print(price(units));
```

```sh
cerune run cart.ceru
```

```text
11
14
```

In Cerune v0.13.0, the right side of `units = units + 1;` reads the current quantity. The assignment stores the result in the variable on the left. A **parameter** names a value that a function receives. The parameter of `price` also has the name `units`. Inside the function it refers to the quantity supplied by that particular call.

| Statement | Quantity afterwards | Price printed by this statement |
| --- | --- | --- |
| `mut units: i64 = 3;` | 3 | — |
| `print(price(units));` | 3 | 11 |
| `units = units + 1;` | 4 | — |
| `print(price(units));` | 4 | 14 |

Move the assignment just above the first `print`. The program now prints `14` twice. Comparing only the last price would miss the change.

## Language design and implementation

Restore the original example and remove only `mut`. Under [Cerune’s reassignment rule](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.en.md#L179), the compiler reports an error at the assignment. The diagnostic points to `7:1`, the start of `units` on line 7. Checking stops before execution, so standard output is empty.

The implementation can choose where to keep values. A virtual machine might give each variable a slot, while a compiler generating machine code might keep the quantity in a CPU register. Both must preserve the order of the original output, `11` followed by `14`.

For a closer look, [the Imp chapter in *Software Foundations*](https://softwarefoundations.cis.upenn.edu/lf-current/Imp.html) uses a small teaching language to define how expressions produce values and how commands update state.

Next, explore the [type system](/en/how/types/) to see which values can represent quantities and prices.
