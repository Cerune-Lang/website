---
title: Array copies, ownership and borrow lifetimes
description: Borrow two parcel weights and keep a copy. Correct the original record and see which readings the copy retains.
---

You reweigh the second and third parcels in a batch of five. The second parcel’s record needs a correction from 550 g to 500 g. Will the second parcel still need an extra check? Save both readings before the correction so you can compare the results.

## Borrow two readings and keep a copy

Save this as `types_ownership.ceru` and run it with Cerune v0.13.0.

```cerune title="types_ownership.ceru"
fn keep(borrow grams: [i64]) -> [i64] {
    return array_copy(grams);
}

mut weights: = [500, 550, 700, 480, 550];
before: = keep(borrow weights[1 .. 3]);
weights[1] = 500;
print(before);
print(weights);
print(before[0] > 500);
print(weights[1] > 500);
```

```sh
cerune run types_ownership.ceru
```

```text
[550, 700]
[500, 500, 700, 480, 550]
true
false
```

Indices start at zero. The range `weights[1 .. 3]` covers indices 1 and 2. Both `before[0]` and `weights[1]` describe the second parcel. Its original reading of 550 g qualified for the extra check. The corrected reading of 500 g falls exactly at the cutoff, so the parcel no longer qualifies. The third parcel still weighs 700 g.

## Who owns each array and how long can you use it?

| Step | Who holds the readings |
| --- | --- |
| Call `keep` | The caller owns the fixed-length array `weights`. With `borrow`, `keep` can read the selected range as `grams`. |
| Evaluate `array_copy(grams)` | `keep` copies the two elements into an independent [dynamic array](/en/reference/arrays/) and returns it. |
| After `keep` returns | The caller owns the copy in `before`. The `mut` declaration lets the caller update `weights` while `before` keeps the old readings. |

The time during which the borrowed range is available is the lifetime of the borrow. Here it starts when `borrow` selects the range and ends when `keep` returns.

Suppose you still pass two readings but only want to know whether the first one exceeded 500 g. Change the return type of `keep` to `bool` and use `return grams[0] > 500;`. Replace `print(before[0] > 500);` with `print(before);` and remove the duplicate print. You can now save the answer without copying the array.

## Try returning the borrowed range

Go back to the original example, change only line 2 to `return grams;` and run the program. Cerune points to `grams` at `2:12` and reports `use array_copy to keep a borrowed slice`. The readings must remain available after `keep` returns. Restore `return array_copy(grams);` to give the caller an array it can own.

After the correction, two parcels weigh more than 500 g. Next, go back to the five original readings, [count the parcels using a loop](/en/paradigms/overview/) and [compare memory use when you also keep the weights](/en/paradigms/compare/).
