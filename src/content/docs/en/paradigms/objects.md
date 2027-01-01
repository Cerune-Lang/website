---
title: Object-oriented programming with types and functions
description: Model an object with a type and operations, trace value copies, choose what to export and see how dot calls resolve in the development build.
sidebar:
  label: Object-oriented programming
---

**Object-oriented programming** starts with the objects in a problem, the information each one holds and the operations it offers. For each operation, decide which values can change and which should stay the same. Naming the operation lets callers use it without repeating the steps.

In Cerune v0.13.0, put the information in the fields of a [named product type](/en/reference/product-types/). Define operations as functions that take a value of that type. A module can export the type and its functions together.

## Value updates and copies

Packing a parcel preserves its ID and adds the weight of the packaging. The `Parcel` type holds the ID and weight. The `pack` function returns a new value, and `is_heavy` tests whether the weight exceeds 500 g. Both take a `Parcel` as their first argument.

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

The update expression in `pack` uses `..parcel` to copy the original value and replaces only `grams`. Both `original` and `packed` describe parcel 42. Keeping both values lets you compare the weight before packing, 500 g, with the weight after packing, 550 g. Follow the [VM instructions](/en/internals/vm/#field-access-and-update-expressions) to see how `pack` keeps the ID and computes the new weight.

If label printing and pricing both call `is_heavy`, you can change the cutoff in one place. Packing the first parcel in the [counting example](/en/paradigms/overview/) raises the number over the limit from three to four.

## Exporting types and functions from a module

To use these definitions in other files, move the type and both functions to `packing.ceru`. Put `pub` at the start of each declaration and add `import "packing.ceru" as packing;` at the top of the original file. Use these names in the calling code.

| Task | Name in the module | Name after import |
| --- | --- | --- |
| Create a parcel | `Parcel` | `packing::Parcel` |
| Pack it | `pack` | `packing::pack` |
| Test its weight | `is_heavy` | `packing::is_heavy` |

Omit `pub` on helpers used only inside the [module](/en/reference/modules/). In v0.13.0, `pub type` exposes every field. Callers can construct parcels by supplying `grams` directly. If weights must fall within a range, one approach is to call the same validation function wherever you receive an external value.

## Dot notation and function calls in the development build

With [dot notation in the v0.14.0 development build](/en/examples/preview/#dot-notation-and-the-first-argument), Cerune evaluates the expression before the dot once and passes the result as the first argument. It evaluates the remaining arguments from left to right. Here is how to read each expression in the original single-file example.

| Expression | Operation |
| --- | --- |
| `packed.grams` | Read the `grams` field. |
| `packed.is_heavy()` | Call `is_heavy(packed)`. |
| `original.pack(50).is_heavy()` | Evaluate `is_heavy(pack(original, 50))` to get `true`. |

Cerune looks up the function name using the rules for an ordinary call. If boxes need a different test, give that function a name such as `box_is_heavy` to specify which one to call. Selecting among methods of the same name by the type of the first argument is still under consideration.

## Operations for each record type

The [shipping manifest example](/en/examples/preview/#box-count-and-total-weight) in the **v0.14.0 development build** records individual box weights for one shipment and groups boxes of equal weight for another. Each manifest needs a box count and a total weight. Put two functions in the fields of `BatchOps` to choose the calculations for each shipment.

```cerune
type BatchOps<T: Record> {
    count: fn(borrow T) -> i64,
    grams: fn(borrow T) -> i64,
}

fn manifest<T: Record>(borrow batch: T, ops: BatchOps<T>) -> (i64, i64) {
    return (invoke(ops.count, borrow batch), invoke(ops.grams, borrow batch));
}
```

The caller supplies `ops` to match the shipment record. In [`T: Record`](/en/reference/generics/#the-record-constraint), `T` stands for the type of that record. Both functions in `BatchOps<T>` borrow a value of that type.

- `Batch<i64>` has one row per box. Set `count` to `fn count::<i64>`, which returns the array length.
- `GroupedBatch` can have several boxes per row. Set `count` to `fn count_boxes`, which adds the `boxes` field from each row.

To support another record format, supply its count and weight functions. The same `manifest` procedure can then fill out the form in the same order. Try setting `count` for `GroupedBatch` to `fn count::<i64>`. The compiler points to the field where the function expects to borrow the wrong type.
