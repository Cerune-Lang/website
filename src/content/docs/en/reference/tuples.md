---
title: Tuples and destructuring
description: Return several values in a tuple and name its elements in a declaration or a match arm.
---

A **tuple** groups values by position. Two tuples have the same type when their element counts and the types at each position match. Cerune evaluates the elements from left to right. Read the first element with `pair._0` and the second with `pair._1`.

## Tuple return values and destructuring

**Destructuring** gives names to the parts of a value. Cerune evaluates the right-hand side once and binds each name on the left to the value at the corresponding position. This function returns hours followed by the remaining minutes.

```cerune title="duration.ceru"
fn duration(minutes: i64) -> (i64, i64) {
    return (minutes / 60, minutes % 60);
}

(hours, minutes): = duration(125);
print(hours);
print(minutes);

time: = duration(90);
print(time._1);
```

Calling `duration(125)` once gives `(2, 5)`. The declaration binds `hours` to `2` and `minutes` to `5`. The last line reads the second element of `(1, 30)` and prints `30`.

| Syntax | Meaning |
| --- | --- |
| `(hours, _): = duration(125);` | Name only the hours. The element at `_` is still computed. |
| `(name, (h, m)): = item;` | Unpack two more values from the second element. |
| `(n,)` | A one-element tuple. `(n)` groups an expression. |

To read values by name, as in `time.hours`, use a [named product type](/en/reference/product-types/).

## Destructuring in match patterns

When an `enum` variant contains a tuple, the matching arm can unpack its elements. The following pattern names the two strings in the `value` field of `Some` as `key` and `value`.

```cerune title="setting.ceru"
import "std:string::split" as split;
import "std:option" as opt;

match split::once("label=A=B", "=") {
    opt::Option::<(string, string)>::Some { value: (key, value) } => {
        print(key);
        print(value);
    },
    opt::Option::<(string, string)>::None {} => {
        print("missing =");
    },
}
```

`split::once` splits at the first `=`. Unpacking the tuple in the `value` field of `Some` prints `label` on the first line and `A=B` on the second. Changing the input to `"label"` takes the `None` branch and prints `missing =`.

You can also unpack a tuple in a [declaration with `?`](/en/reference/results/) when the caller should receive `None`.

[Tuple types and evaluation order](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.en.md#tuples-and-destructuring-declarations) · [Read one decimal digit at a time](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/tuple_bindings.ceru) · [Handle repeated separators](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/split_fields.ceru)
