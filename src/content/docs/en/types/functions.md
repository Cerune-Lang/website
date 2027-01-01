---
title: Function types and generics
description: How Cerune types function values, infers type arguments from data and functions, and checks constraints on type parameters.
---

A **function type** specifies the types and order of the parameters and the return type. **Generics** let you define functions and types that take type arguments. Together, they let callers choose both the type of data and the function to apply while reusing the same procedure.

## Function values and calls

The type `fn(i64) -> bool` describes a function that accepts one `i64` and returns a `bool`. A parameter of this type accepts a named function or closure with a matching signature. A **closure** is an anonymous function that captures values from surrounding variables when you create it. For example, a closure that captures a weight limit needs only the weight as an argument when you call it.

| Notation | Meaning |
| --- | --- |
| `fn test` | Get the named function `test` as a [function value](/en/reference/functions/). |
| `test(x)` | Call a function by name. |
| `invoke(f, x)` | Call the function held by a variable or parameter `f`. |

The expression `fn test` requires a Cerune function with concrete types and by-value parameters. The entry point `main` is excluded. For a function that borrows an argument or an external function, define a wrapper with concrete, by-value parameters and pass the wrapper.

In v0.13.0 you can use the same approach for a generic function. In the v0.14.0 development build, you can [specify its type and length arguments](/en/reference/development/#generic-function-values) and pass the resulting function directly.

## Type parameters and type arguments

A **type parameter** such as `T` stands for a type in a declaration. The type supplied for `T` at a call is a **type argument**. For instance, when `T` is `string`, a function of type `fn(T) -> bool` accepts one string. The ability to apply one definition to several types is called **parametric polymorphism**.

- Every occurrence of `T` in a single call must agree on one type. The compiler can infer it from the data arguments and from the parameter and return types of functions passed as arguments.
- To supply type arguments explicitly, list them in declaration order inside `::<...>`. The compiler [specializes the function](/en/internals/components/#generics) and checks its body for each combination of types in use.
- [Type constraints](/en/reference/generics/) apply to inferred and explicit types alike. Use `T: Integer` for integers, `T: Float` for floating-point types or `T: Number` for either.

## Predicates and type argument inference

The function `both` checks whether two values pass the same test. The types of `first` and `second` must match the input type of the predicate `test`. All three positions use `T`. Save the code as `types_functions.ceru` and run it with Cerune v0.13.0.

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

| Values passed | Inferred `T` | Predicate type | Result |
| --- | --- | --- | --- |
| `550i64` and `700i64` | `i64` | `fn(i64) -> bool` | `true` because both parcels weigh more than 500 g |
| `"A12"` and `""` | `string` | `fn(string) -> bool` | `false` because the second tracking code is empty |

You can also write the first call as `both::<i64>(550, 700, fn is_heavy)`. The expression `fn is_heavy` supplies a function value. The call `is_heavy(550)` yields the result `true`.

### Conflicting type arguments and constraint violations

Try these changes independently on the original code and check the diagnostics.

- On line 13, replace `fn is_heavy` with `fn has_code`. Cerune reports `conflicting arguments for T` at `13:28`. The weights imply `i64` and the predicate expects `string`.
- In the declaration, change `both<T>` to `both<T: Number>`. The call with tracking codes on line 14 now produces `T requires Number, found string`.

### Predicate evaluation order

Change `550i64` to `500i64` in the original code. Now `invoke(test, first)` returns `false`. Because `&&` uses [short-circuit evaluation](/en/how/evaluation/), the second test runs only when the first returns `true`. Add `print(grams);` just before the `return` in `is_heavy` to see that the only weight printed is 500.
