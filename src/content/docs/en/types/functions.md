---
title: Function types and generics
description: Pass a weight test or a tracking code test to a function that checks two parcels. See how Cerune infers a type and where it reports conflicting arguments.
---

Do both parcels weigh over 500 g? Do both have a tracking code? Each question asks whether two values pass the same test. Give `both` the two values and a function that performs the test.

## Choose a test

Save this as `types_functions.ceru` and run it with Cerune v0.13.0.

```cerune title="types_functions.ceru"
fn both<T>(first: T, second: T, test: fn(T) -> bool) -> bool {
    return invoke(test, first) && invoke(test, second);
}

fn is_heavy(grams: i64) -> bool {
    return grams > 500;
}

fn has_code(code: string) -> bool {
    return code != "";
}

print(both(550i64, 700i64, fn is_heavy));
print(both("A12", "", fn has_code));
```

```sh
cerune run types_functions.ceru
```

```text
true
false
```

Both 550 g and 700 g exceed 500 g. The second tracking code is the empty string `""`, so the second call returns `false`.

The expression `is_heavy(550)` calls the function immediately and returns `true`. Writing `fn is_heavy` [passes the function itself as a value](/en/reference/functions/). Inside `both`, `invoke(test, first)` calls that function. The [right side of `&&`](/en/how/evaluation/) checks the second value only if the first passes.

## What does T stand for in each call?

The `T` in `both<T>` is a type parameter. The function type `fn(T) -> bool` describes a function that accepts one value of type `T` and returns a Boolean. Within one call, `first` and `second` must both have the type that `test` accepts.

| Values passed | Inferred `T` | Type of the test function |
| --- | --- | --- |
| `550i64` and `700i64` | `i64` | `fn(i64) -> bool` |
| `"A12"` and `""` | `string` | `fn(string) -> bool` |

[Generics](/en/reference/generics/) let you define one function that applies the same steps to values of several types. This is called parametric polymorphism. Cerune [creates a version for each type you use](/en/internals/components/#generics). You can specify the type in the first call with `both::<i64>(550, 700, fn is_heavy)` and get the same result.

## Try the tracking code test on weights

Replace `fn is_heavy` in the first `print` with `fn has_code`. The position `13:28` points to the start of `fn has_code`. The weights give `i64` for `T`, while the test function requires `string`. Cerune reports `conflicting arguments for T`.

Restore `fn is_heavy` and change `550i64` to `500i64`. The first test returns `false`, so `both` has its answer before checking the 700 g parcel.

Next, [keep a copy of the readings before reweighing a parcel](/en/types/ownership/).
