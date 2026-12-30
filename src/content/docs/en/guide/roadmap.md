---
title: Roadmap
description: Try released and preview features and follow the plan for types, programming paradigms and Syntax Profiles.
---

## Try v0.13.0

Follow the [installation guide](/en/guide/getting-started/) and try finding timetable rows containing `港`.

```sh
cerune run examples/matching_rows.ceru
```

Run it from the [source directory](/en/guide/getting-started/#repository-examples). The row indices are `[1, 3, 4]` for the whole timetable and `[1, 2]` within its last three rows. Clearing the search field gives `[]`.

| Question | Example |
| --- | --- |
| How do I format declarations consistently? | [Use the project settings](/en/guide/projects/#syntax-profiles-and-declaration-formatting) |
| How can I share a saved app? | [Package and inspect an IR file](/en/cli/overview/#saving-and-running-instructions) |
| How do I handle a name that ends halfway through a character? | [Check a UTF-8 field](/en/reference/results/) |
| Can two functions use different thresholds? | [Pass a closure to a function](/en/reference/functions/) |
| Which calculations can run just once per loop? | [Inspect the moves in SSA](/en/internals/ssa/) |
| Follow four color channels from source to GPU | [Parallel color mixing](/en/guide/compute/) |
| Does the GPU draw the same wave as the CPU? | [Compare pixels and timings](/en/examples/gallery/) |
| Can I use the UI during a Git query? | [Switch repositories or cancel a scan](/en/reference/io/) |
| What if the peer closes early? | [Check the received prefix](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/network/async_echo.ceru) |

[Release notes](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/distribution/v0.13.0-notes.en.md) · [Compiler manifest and SHA-256 checksums](https://github.com/Cerune-Lang/Cerune/releases/download/v0.13.0/dist-manifest.json) · [Hardware checks](https://github.com/Cerune-Lang/Cerune/issues/472)

## In development for v0.14.0

The [development examples](/en/examples/preview/) weigh a shipment with a loop and with `map` and `fold`. Try indented blocks and zero-padded integers in the same build.

## Language development priorities

A parcel counter raises three questions. Which values can it accept? How does it count the parcels? Which spelling does the project use? Comparing examples in the release and the development build helps us decide what to add next.

| Priority | What we want to learn |
| --- | --- |
| [Type system](/en/types/overview/), [programming paradigms](/en/paradigms/overview/) and [Syntax Profiles](/en/syntax/overview/) | What happens if we mix up two identifiers? How much memory do we need to [count or collect parcels](/en/paradigms/compare/)? Does [changing the spelling](/en/syntax/playground/) preserve the answer? |
| [Maps and sets (development build)](/en/reference/development/#maps-and-sets) | Warehouse 11 has no records. Warehouse 12 has two with a net change of zero. Compare the [array lookup](/en/reference/collections/#binary-search-and-matching-ranges) and check which values remain at the entry limit. |
| Operations required of a type | How should we specify key comparisons to catch a value that cannot be compared? |
| Several ways to express one aggregation | What calls and copies result from passing a predicate, calling an operation on a value or storing each column in its own array? |
| More syntax choices | Can we shorten common expressions while preserving evaluation order and pointing to the cause of an error? |
| Trials in related projects | Compare results, execution time and memory use before and after updating a Repolarium search. |

The development build includes experimental standard APIs for maps and sets. Type constraints and additional spellings are proposals. The [compiler roadmap](https://github.com/Cerune-Lang/Cerune/blob/master/docs/design/language-roadmap.en.md#development-order-and-completion-criteria) sets out how examples and test results inform each release.

## Earlier releases

- [v0.12.0](https://github.com/Cerune-Lang/Cerune/blob/v0.12.0/docs/distribution/v0.12.0-notes.en.md) added checks for truncated UTF-8, closures and saved IR and VM instructions. [Upgrade from v0.12.0](/en/guide/getting-started/#update-or-remove-a-version)
- [v0.11.0](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/docs/distribution/v0.11.0-notes.en.md) added WGSL generation, CPU and GPU comparisons, and optional constant folding. [Compiler manifest for v0.11.0](https://github.com/Cerune-Lang/Cerune/releases/download/v0.11.0/dist-manifest.json)
- [v0.10.0](https://github.com/Cerune-Lang/Cerune/blob/v0.10.0/docs/distribution/v0.10.0-notes.en.md) added GPU drawing and asynchronous I/O. [Compiler manifest for v0.10.0](/releases/v0.10.0/dist-manifest.json)
- [v0.9.2](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/docs/distribution/v0.9.2-notes.en.md) added timeline selection, drag cancellation and offline RGB frames.
- [v0.9.1](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/docs/distribution/v0.9.1-notes.en.md) brought native GUI packages to Linux and macOS and introduced offline installation.
- [v0.9.0](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/docs/distribution/v0.9.0-notes.en.md) introduced the GUI, 2D and 3D graphics, and CPU rendering.

## Next steps

| Version | What to try |
| --- | --- |
| Upcoming 0.x releases | Compare output and stop locations of older apps after upgrades. Include more cases that use files and child processes. |
| v1.0.0 | Define compatibility guarantees for the language and public APIs. Keep testing projects from previous releases. |

Measurements and application experience guide the plan. The [project roadmap](https://github.com/Cerune-Lang/Cerune/blob/master/docs/design/language-roadmap.en.md) describes how we evaluate releases and which research projects run in parallel.
