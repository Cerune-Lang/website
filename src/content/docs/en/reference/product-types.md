---
title: Named product types
description: Declaring fields and defaults with type, updating named products, reassigning whole values and evaluating expressions in order.
---

A **named product type** groups several values into named fields. Declare it with `type` and construct values using the type name.

[Tuples](/en/reference/tuples/) give access by position. A named product lets you read a field by name, as in `task.title`. Use [type parameters](/en/reference/generics/) to let the caller choose the field type.

## Definitions and construction

Each field declaration gives a name and an explicit type. The compiler rejects `infer` as a field type. Add `= expression` to supply a default. Construct a value with comma-separated `field: expression` entries in any order. A trailing comma is optional.

When constructing a value from scratch, supply every field that lacks a default. Omitted fields take their defaults from the type declaration.

Keep the following `Task` declaration for the remaining examples on this page.

```cerune
type Task {
    title: string,
    done: bool = false,
    priority: i64 = 1,
}

task: Task = Task {
    title: "Review translations",
};

print(task.title);    // Review translations
print(task.done);     // false
print(task.priority); // 1
```

The `title` field is required. The example omits `done` and `priority`, so they take the defaults `false` and `1`.

Fields can hold numbers, strings, arrays and other named product types.

## Field access and nominal types

Access fields using `.`. Nested fields can be read using expressions such as `group.task.title`.

**Each named product declaration defines a distinct type.** If `Task` and `ArchivedTask` declare identical fields, a parameter of type `Task` still requires a `Task` value.

Type declarations appear at the top level. Within a file, type names can be referenced regardless of declaration order. Product types may appear as function parameters and results, or as array element types.

## Update expressions and inherited field values (..base)

An **update expression** copies an existing value and returns a new one with selected fields replaced. Put one `..base` first inside the braces, followed by the fields to replace. The base expression must have the same named product type as the new value.

```cerune
initial: Task = Task {
    title: "Review translations",
};

completed: Task = Task {
    ..initial,
    done: true,
};

print(initial.done);    // false
print(completed.done);  // true
print(completed.title); // Review translations
```

`Task { ..initial, done: true }` evaluates and copies `initial` once, then replaces only `done`. The values of `title` and `priority` come from `initial`.

Use `Task { ..initial }` to copy all fields unchanged.

## Reassigning a whole value to a mutable variable

A variable declared with `mut` can receive the **entire new value** produced by an update expression. The compiler rejects direct assignments to fields such as `task.done = true;`.

```cerune
mut current: Task = Task { title: "Review translations" };
before: Task = current;

current = Task { ..current, done: true };

print(before.done);  // false
print(current.done); // true
```

After the assignment to `current`, `before.done` still holds the copied value `false`. Copies of array fields have their own elements. String contents remain immutable.

Whole-product `==`, `!=`, and `print` are supported. See [aggregate value rules](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/aggregate-values.en.md) for exact comparison and display behavior.

## Borrowing a named product

**v0.14.0 development build.** In the [readings example](https://github.com/Cerune-Lang/Cerune/blob/37b5f053132496b706d355e15bb6476a1bcf8b7d/examples/borrowed_record.ceru), `Batch<T>` holds a name and an array of readings. The `first` function declares its parameter as `borrow batch: Batch<T>`. Calling `first(borrow report.batch)` lets the function read the first value directly from the original array during the call.

Given an array `batches`, `first(borrow batches[i])` evaluates the index `i` once and borrows the `Batch<T>` at that position. With `batch: = batches[i];` followed by `first(borrow batch)`, the assignment copies the readings into the local variable. The [search example](/en/reference/collections/#borrowing-and-copying-rows-during-a-search) compares the storage required by each approach.

In `saved: = snapshot(borrow report.batch);`, the statement `return batch;` in `snapshot` copies the value, including the array. After the evening batch `[9]` replaces the morning batch in `report`, `saved.readings` still holds the morning readings `[12, 17]`.

## Expression evaluation order

In a regular constructor, omitted fields take their declared defaults. In an update, their values come from `base`.

| Syntax | Evaluation order |
| --- | --- |
| `Task { title: expr, ... }` | Evaluate explicit fields in source order, then omitted defaults in definition order |
| `Task { ..base, done: expr }` | Evaluate and copy `base` once, then evaluate replacement expressions in source order |

Even when an update replaces every field, it evaluates `base` first. A runtime error stops evaluation at that point. Assignment takes place only after all expressions succeed.

The core [product_update_order.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/product_update_order.ceru) program demonstrates this order using visible output.

## Field validation and visibility

- Declare at least one field in a product type. Even if all fields have defaults, a regular constructor must supply at least one field.
- Recursive types that would nest indefinitely fail type checking.
- The compiler checks field names, detects duplicate fields and missing required entries and verifies that the supplied values have the declared types.

Use `pub type` to expose a product type to other files. All fields of a public product type are accessible. See [Modules](/en/reference/modules/).

## Examples and primary sources

- [product-point.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/product-point.ceru) — Definitions, defaults, and field access
- [product_update.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/product_update.ceru) — Copies, nested values, and arrays
- [product_update_order.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/product_update_order.ceru) — Evaluation order of updates and defaults
- [product_arrays.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/product_arrays.ceru) — Arrays of named types
- [Language reference (primary source)](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.en.md)
- [Named product type design](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/product-types.en.md)
- [Product update design](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/product-updates.en.md)

This page summarizes implemented features. For exact type-checking, evaluation order, and runtime failure behavior, consult the primary sources.
