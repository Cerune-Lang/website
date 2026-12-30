---
title: Compound types for a parcel ticket
description: Use a named product type for the parcel, a sum type for its weighing status and a tuple for the two items to print on a ticket.
---

Parcel 12 arrives at warehouse 12. Its ticket needs a parcel ID and an instruction. If the parcel is still waiting to be weighed, the ticket should tell someone to weigh it.

## Turn a parcel record into a ticket

Save this as `types_compounds.ceru` and run it with Cerune v0.13.0.

```cerune title="types_compounds.ceru"
type WarehouseId { value: u64 }
type ParcelId { value: u64 }
enum Weight { Pending, Measured { grams: i64 } }
type Parcel { id: ParcelId, warehouse: WarehouseId, weight: Weight }

fn ticket(parcel: Parcel) -> (ParcelId, string) {
    label: = match parcel.weight {
        Weight::Pending {} => "weigh",
        Weight::Measured { grams: g } if g > 500 => "heavy",
        Weight::Measured { grams: _ } => "standard",
    };
    return (parcel.id, label);
}

parcel: = Parcel {
    id: ParcelId { value: 12u64 },
    warehouse: WarehouseId { value: 12u64 },
    weight: Weight::Measured { grams: 550 },
};
(id, label): = ticket(parcel);
print(id.value);
print(label);
```

```sh
cerune run types_compounds.ceru
```

```text
12
heavy
```

| Information needed | Why the type fits |
| --- | --- |
| The parcel ID, warehouse ID and weighing status together | The [named product type](/en/reference/product-types/) `Parcel` holds all three. Read each field by name, as in `parcel.id`. |
| Either pending or measured with a known weight | The `enum` declares the alternatives of the [sum type](/en/reference/enums-match/) `Weight`. Only `Measured` carries `grams`. |
| Two items for the printer | Return a [tuple](/en/reference/tuples/) of type `(ParcelId, string)`. The caller names its elements `id` and `label` in that order. |

## Which instruction applies at exactly 500 g?

`match` tries the branches in order. The pattern `grams: g` gives the weight a name. A parcel with `g > 500` gets `"heavy"`. Change `grams: 550` to `grams: 500`. The next branch handles the remaining measured parcels and gives `"standard"`. The `_` means this branch can ignore the weight.

Delete the line containing `"standard"`. Cerune reports `missing variants: Measured` at `match` on line 7 because parcels weighing 500 g or less still need an instruction. Restore the line, then replace `Weight::Measured { grams: 500 }` with `Weight::Pending {}`. The ticket now says `weigh`. The `Pending` variant alone captures the parcel’s status.

## Can the compiler tell the two 12s apart?

Change the return statement to `return (parcel.warehouse, label);` and run the program. Cerune points to `parcel.warehouse` at `12:13` and reports `expects ParcelId, found WarehouseId`. The diagnostic uses `_0` for the first element of the tuple. Restore `parcel.id` to supply the parcel ID the ticket needs.

[Give each ID its own type](/en/reference/types/#catch-a-mix-up-between-ids) and Cerune can tell them apart by their declarations even when their fields match. The same idea works for units. Wrap an integer in `Grams` or `Kilograms` and Cerune can flag a call that passes kilograms where a function expects grams.

A [type alias in the v0.14.0 development build](/en/reference/development/#name-existing-types) lets you write `type Mass = i64;`. Then `Mass` and `i64` name the same type. You can pass an `i64` directly while using the name `Mass` to show which values represent weights.

[Choosing types](https://github.com/Cerune-Lang/Cerune/blob/master/docs/design/type-choices.en.md) has a second example that looks up the warehouse location by ID. Next, [check weights and tracking codes with the same function](/en/types/functions/).
