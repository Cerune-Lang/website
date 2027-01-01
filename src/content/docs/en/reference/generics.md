---
title: Generics and type constraints
description: Check integer and floating-point ranges with the same function and declare an enum with a type parameter.
---

**Generics** let you define functions and types using type parameters such as `T`. Each occurrence of the same parameter stands for the same type in a given use. The compiler [instantiates the definition](/en/internals/components/#generics) with the types determined at the call or other point of use.

## Type argument inference and constraints

`T: Number` accepts the eight integer types, `f32` and `f64`. Use `Integer` for integers only or `Float` for floating-point types only. For example, a function that extracts the low bit with a bitwise operation can use `T: Integer`.

The compiler applies the constraint to both inferred and explicit types. It checks the function body for each type used in a call. For fixed arrays the compiler can [infer both the element type and the length](/en/reference/functions/#functions-with-type-and-array-length-parameters).

The `accepts` function below uses one numeric type for the value and both limits. It checks volume against a range of 0 to 100 and gain against a range of 0.0 to 1.0.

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

In the v0.14.0 development build, `check: = fn accepts::<u8>;` gives `check` the type `fn(u8, Limits<u8>) -> bool`. Calling `invoke(check, 120u8, volume)` also returns `false`. The compiler checks `T: Number` when you [take the function as a value](/en/reference/development/#generic-function-values), so replacing the expression with `fn accepts::<bool>` produces a type error there.

## The Record constraint

In the **v0.14.0 development build**, write `T: Record` to accept named product types such as `Limits<u8>` above. For an alias, the compiler checks the type it names.

| Type supplied for `T` | How the compiler checks `T: Record` |
| --- | --- |
| `Limits<u8>` | Accepted because `type Limits<T: Number> { … }` declares a named product. |
| `Volume` in `type Volume = Limits<u8>;` | Accepted because the alias names `Limits<u8>`. |
| `u8`, `(u8, u8)`, `[u8]`, `fn(u8) -> bool` or a type declared with `enum` | A number, tuple, array, function or sum type fails the constraint. |

With `T: Record`, a function can borrow a value using `borrow item: T` and pass it to a function of type `fn(borrow T) -> i64`. Each product declaration determines the available fields, such as `low` and `high`. In the [parcel weight example](/en/reference/development/#function-values-that-borrow-arguments), `packed` reads the `weights` field of a `Parcel`. The generic `weigh` procedure calls `packed`.

## Operations supplied as functions

A type constraint such as `Integer` determines which types a function accepts. When a record has several useful orderings, the caller can pass a function that specifies the order for this call. In the [development key lookup](/en/reference/development/#matching-and-extracting-keys), the compiler checks the parameters and return type of that function. The caller still needs to ensure the search order matches the order of the data.

## Enums with type parameters

An `enum` can declare a type parameter for the value a variant carries. Here the `Sample` variant of `Reading<T>` holds a measurement of type `T`. Use `match` to check whether a reading is available.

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
