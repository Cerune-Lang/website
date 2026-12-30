---
title: Compound types
description: How product and sum types represent information, when types match and how patterns and exhaustiveness checks work in match expressions.
---

A **compound type** groups fields or describes the possible states of a value. Its definition tells you which fields are always present and which are available only in a particular state.

## Product and sum types

A value of a **product type** holds all its parts together. A value of a **sum type** holds one of the declared alternatives, called a variant, along with any data that variant carries.

| Type | What determines its identity | How to read a value |
| --- | --- | --- |
| [Named product type](/en/reference/product-types/) | The `type` declaration and any type arguments | Access a field by name. |
| [Tuple](/en/reference/tuples/) | A product type determined by its length and the type at each position | Read elements with `._0`, `._1` and so on, or name them in order by destructuring the tuple. |
| [Sum type](/en/reference/enums-match/) | The `enum` declaration and any type arguments | Use `match` to identify the variant and a pattern to extract its fields. |

[Giving each use of an integer its own type](/en/reference/types/#named-types-and-type-identity) helps the compiler catch mix-ups. For example, declare `Grams` and `Kilograms` as named product types, each with a single `i64` field. Passing `Kilograms` to a function expecting `Grams` produces an error at that argument.

The v0.14.0 development build also supports [aliases](/en/reference/development/#type-aliases-and-type-arguments) for existing types. With `type Mass = i64;`, both `Mass` and `i64` name the same type. A function expecting `Mass` accepts an `i64` directly.

## Patterns and exhaustiveness

A `match` evaluates its input once and tries each branch in order. An `if` condition after a pattern is a **guard**. Cerune evaluates the guard when the variant matches and proceeds to the next branch if the guard is `false`.

A match is **exhaustive** when it covers all possible inputs. Cerune requires an unguarded branch for each variant. When you use `match` as an expression, all branches must produce values of the same type.

## Matching variants and returning a tuple

Parcel 12 arrives at warehouse 12. The product type `Parcel` holds the parcel ID, warehouse ID and weighing status. The sum type `Weight` represents that status. Only the `Measured` variant carries a weight in `grams`. Save the code as `types_compounds.ceru` and run it with Cerune v0.13.0.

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

The `ticket` function returns a tuple containing the parcel ID and the instruction to print. The declaration `(id, label): = ticket(parcel);` names its two elements. The pattern `grams: g` binds 550 to `g`, so `g > 500` selects `heavy`.

### Branch selection

Try each value for the `weight` field in the original code and check the printed instruction.

| Value of `weight` | Instruction | Why the branch matches |
| --- | --- | --- |
| `Weight::Measured { grams: 500 }` | `standard` | The guard is false, so execution reaches the next `Measured` pattern. The `_` in `grams: _` skips the field. |
| `Weight::Pending {}` | `weigh` | The first branch handles parcels waiting to be weighed. |

### Type checker diagnostics

- Remove the line containing `"standard"` from the original code. Cerune reports `missing variants: Measured` at `match` on line 7. Restore the line to cover parcels weighing 500 g or less.
- Change line 12 to `return (parcel.warehouse, label);`. Cerune reports `expects ParcelId, found WarehouseId` at `12:13`. The diagnostic uses `_0` for the first element of the tuple. Restore `parcel.id` there to match the declared return type.
