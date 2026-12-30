---
title: Object-oriented programming with parcel values and operations
description: Keep a parcel ID while changing its packed weight. Group the type and functions in a module and try dot calls in the development build.
sidebar:
  label: Object-oriented programming
---

Add 50 g of packaging to the first of our [five parcels](/en/paradigms/overview/), which weighs 500 g. Its ID stays 42. Does it exceed the 500 g limit before packing? What about afterwards?

In object-oriented programming you consider each object, the information it holds and the operations it offers. Here a parcel has an ID and a weight. We want two operations on one parcel, packing it and testing its weight.

## Take a parcel and return a new one

In Cerune v0.13.0, the [named product type](/en/reference/product-types/) `Parcel` holds the data. Each operation is a function that takes a `Parcel` as its first argument.

```cerune title="style_parcel.ceru"
type Parcel {
    id: i64,
    grams: i64,
}

fn pack(parcel: Parcel, extra: i64) -> Parcel {
    return Parcel { ..parcel, grams: parcel.grams + extra };
}

fn is_heavy(parcel: Parcel) -> bool {
    return parcel.grams > 500;
}

original: = Parcel { id: 42, grams: 500 };
packed: = pack(original, 50);
print((original.id, original.grams, is_heavy(original)));
print((packed.id, packed.grams, is_heavy(packed)));
```

```sh
cerune run style_parcel.ceru
```

```text
(42, 500, false)
(42, 550, true)
```

The [update expression](/en/reference/product-types/) in `pack` uses `..parcel` to copy the original value and then replaces just `grams`. Both `packed` and `original` have ID 42. Printing both values after packing lets you compare the original 500 g with the new 550 g.

Putting the rule in `is_heavy` lets label printing and pricing use the same test. If you replace the first parcel with `packed`, the number of parcels over the limit rises from three to four.

## Choose the operations to expose from a module

To reuse these operations, move the type and both function definitions to `packing.ceru`. Put `pub` before each definition. Start the original file with `import "packing.ceru" as packing;` and use the following names there.

| Purpose | Original name | After importing |
| --- | --- | --- |
| Create a parcel | `Parcel` | `packing::Parcel` |
| Pack it | `pack` | `packing::pack` |
| Test its weight | `is_heavy` | `packing::is_heavy` |

You can keep helper functions local to the [module](/en/reference/modules/) by omitting `pub`. In v0.13.0, `pub type` exposes every field. Callers can construct parcels with weights of their own choosing. If you need to validate weights, decide where to check each source of input.

## Chain operations in the development build

With [dot calls in the v0.14.0 development build](/en/examples/preview/#put-the-first-argument-before-the-dot), the original single-file example can use `original.pack(50).is_heavy()` for `is_heavy(pack(original, 50))`. In both forms, `pack` returns a parcel first, then `is_heavy` receives that parcel and returns `true`.

The expression `packed.grams` reads a field. For `packed.is_heavy()`, Cerune [looks up the function name](/en/internals/components/#name-resolution) and calls `is_heavy(packed)`. If boxes need a different rule, give that function a name such as `box_is_heavy`. Selecting among methods of the same name by type is still under consideration.
