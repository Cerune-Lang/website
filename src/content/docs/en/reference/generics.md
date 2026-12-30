---
title: Generics and type constraints
description: Check integer and floating-point ranges with the same function and declare an enum with a type parameter.
---

Generics let you define a function or type once. The compiler [instantiates it](/en/internals/components/#generics) for the types you supply. This example checks the volume setting from 0 to 100 and the gain from 0.0 to 1.0 with the same function.

## Check a numeric range

```cerune title="limits.ceru"
type Limits<T: Number> {
    low: T,
    high: T,
}

fn accepts<T: Number>(n: T, limits: Limits<T>) -> bool {
    return limits.low <= n && n <= limits.high;
}

volume: Limits<u8> = Limits::<u8> { low: 0, high: 100 };
gain: = Limits::<f64> { low: 0.0, high: 1.0 };

print(accepts(120u8, volume));
print(accepts::<f64>(0.5, gain));
```

The volume of `120` exceeds the upper limit, so the first line reads `false`. The gain of `0.5` falls within range, so the second reads `true`.

| Syntax | Meaning |
| --- | --- |
| `Limits<u8>` | A [named product type](/en/reference/product-types/) with two `u8` fields |
| `Limits::<u8> { … }` | A value with a particular lower and upper limit |
| `accepts(120u8, volume)` | The compiler infers `u8` for `T` from the arguments |
| `accepts::<f64>(0.5, gain)` | The caller specifies `f64` for `T` |

`T: Number` accepts the eight integer types, `f32` and `f64`. Use `Integer` for integers only or `Float` for floating-point types only. For example, a function that extracts the low bit with a bitwise operation can use `T: Integer`.

The compiler applies the constraint to both inferred and explicit types. It checks the function body for each type used in a call. For fixed arrays the compiler can [infer both the element type and the length](/en/reference/functions/#functions-with-type-and-array-length-parameters).

## Give an enum the type of a measurement

```cerune title="sensor.ceru"
enum Reading<T> {
    Sample { value: T },
    Offline,
}

reading: = Reading::<f64>::Sample { value: 21.5 };
match reading {
    Reading::<f64>::Sample { value: degrees } => { print(degrees); },
    Reading::<f64>::Offline {} => { print("offline"); },
}
```

A `Reading<f64>` carries either a temperature in `Sample` or an `Offline` status. This example prints `21.5`. Replace the initializer with `Reading::<f64>::Offline {}` to print `offline`. The standard [`Option<T>` and `Result<T, E>`](/en/reference/results/) types are also generic enums.

[Try integer and floating-point constraints](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/generic_constraints.ceru) · [Type arguments and inference](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/generic-functions.en.md) · [Generic enums](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/sum-types.en.md)
