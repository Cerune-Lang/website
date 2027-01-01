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

In v0.13.0, the expression `fn test` requires a Cerune function with concrete types and by-value parameters. The entry point `main` is excluded. For a generic function, a function that borrows an argument or an external function, define a wrapper with concrete, by-value parameters and pass the wrapper.

## Parameter passing and function types

In the v0.14.0 development build, you can [supply type and length arguments](/en/reference/development/#generic-function-values) to pass a generic function directly. You can also [pass a function that borrows arguments](/en/reference/development/#function-values-that-borrow-arguments). The function type records which parameters use `borrow`.

Suppose `type Parcel { weights: [i64] }` records the weights of the items in a parcel. The type of `f` tells you how to pass the parcel or its weights.

| Type of `f` | Call | What the function receives |
| --- | --- | --- |
| `fn(Parcel) -> i64` | `invoke(f, parcel)` | A copy of the parcel, including its array. |
| `fn(borrow Parcel) -> i64` | `invoke(f, borrow parcel)` | Read access to the original parcel during the call. |
| `fn(borrow [i64]) -> i64` | `invoke(f, borrow parcel.weights[1 .. 3])` | The elements at indices 1 and 2 of the original array. |

For example, a field of type `fn(borrow Parcel) -> i64` accepts a function whose parameter is declared as `borrow parcel: Parcel`. If you supply a function that declares `parcel: Parcel`, the compiler reports the type mismatch at that field.

When a function borrows rows from a two-dimensional array, the type tells you what to expect in each row. With `fn(borrow [[i64; 2]]) -> i64`, every row contains two integers. With `fn(borrow [[i64]]) -> i64`, each row is a dynamic array and lengths can vary. To borrow an array of function values, call the receiving function directly by name.

## Type parameters and type arguments

A **type parameter** such as `T` stands for a type in a declaration. The type supplied for `T` at a call is a **type argument**. For instance, when `T` is `string`, a function of type `fn(T) -> bool` accepts one string. The ability to apply one definition to several types is called **parametric polymorphism**.

- Every occurrence of `T` in a single call must agree on one type. The compiler can infer it from the data arguments and from the parameter and return types of functions passed as arguments.
- To supply type arguments explicitly, list them in declaration order inside `::<...>`. The compiler [specializes the function](/en/internals/components/#generics) and checks its body for each combination of types in use.
- [Type constraints](/en/reference/generics/) apply to inferred and explicit types alike. Use `T: Integer` for integers, `T: Float` for floating-point types or `T: Number` for either. In the v0.14.0 development build, [`T: Record`](/en/reference/generics/#the-record-constraint) accepts named product types.

In the v0.14.0 development build, [`try_zip_fold<L, R, A>`](/en/reference/collections/#aggregating-rows-and-columns) can infer `L` and `R` from the two columns and `A` from the initial value. In the [box weight example](/en/paradigms/compare/#weighing-boxes-by-row-and-by-column), the box count is a `u8`, while the weight per box and the running total are both `i64`. The function `weigh_group` takes the running total first, then the count and weight per box. Its type `fn(A, L, R) -> A` becomes `fn(i64, u8, i64) -> i64`.

### Inferring the error type from the return type

In the v0.14.0 development build, [`try_fold` and `try_fold_rows`](/en/reference/collections/#returning-the-first-error) infer the error type `E` from the return type `Result<A, E>` of the step function. Consider the call `transform::try_fold_rows(borrow layers, start, fn connect)` in the [neural network example](https://github.com/Cerune-Lang/Cerune/blob/5fcfcd158f0c0a5e4921acf11ed5ddc01137b5a2/examples/layer_chain.ceru).

| Type parameter | Inferred type | Where it comes from |
| --- | --- | --- |
| `T` | `Layer` | `connect` borrows one row of `layers` as `borrow layer: Layer`. |
| `A` | `Chain` | The initial value `start` and the running value that `connect` returns in `Ok` have this type. |
| `E` | `Mismatch` | The return type of `connect` is `Check`, an alias for `res::Result<Chain, Mismatch>`. |

With `borrow layers[2 .. 4]`, the last two layers connect as `2 → 3 → 1`. The field `parameters: 13` in `Ok` counts the weights and biases across both layers, nine in the first and four in the second. With the full array, the first layer produces three outputs and the next expects four inputs. The `Mismatch` in `Err` has `index: 1`, `expected: 3` and `actual: 4`.

If you drop `borrow` from the row parameter of `connect`, it takes the row by value. Since `try_fold_rows` expects a function that borrows the row, the compiler points to `fn connect` at the call site and shows both types. The name `std:result::Result` in the diagnostic identifies the `Result` declared in the standard module `std:result`.

[Compare a loop and `try_fold_rows`](https://github.com/Cerune-Lang/Cerune/blob/5fcfcd158f0c0a5e4921acf11ed5ddc01137b5a2/experiments/timing/README.en.md#ending-a-scan-of-borrowed-records-at-the-first-error). Both report the first connection error while keeping the parameters for all four layers in 216 bytes of array storage.

See [early exit from a fold](/en/paradigms/compare/#early-exit-from-a-fold) to check exactly which weights a program examines before returning an error.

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

In the v0.14.0 development build, the compiler groups functions used as values throughout the program by type. If a type has just one target and it captures no variables, the helper for `invoke` forwards the arguments directly to that function.

Here, `is_heavy` is the only target of type `fn(i64) -> bool`. During the first test, `both` and `is_heavy` are active, so the [call depth](/en/cli/overview/#diagnostics-and-limits) is 2. The [execution trace](/en/cli/trace/) records `invoke(test, first)` as the call site for `is_heavy`.
