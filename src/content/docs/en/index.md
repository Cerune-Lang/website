---
title: Cerune Docs
description: Explore Cerune’s type system, programming paradigms and syntax profiles, then follow source expressions through execution.
template: splash
hero:
  title: Cerune Docs
  tagline: Trace a source expression to the instructions it produces and see the order of execution.
  actions:
    - text: Install and run v0.13.0
      link: /en/guide/getting-started/
      icon: right-arrow
    - text: Graphics gallery
      link: /en/examples/gallery/
      icon: right-arrow
      variant: secondary
    - text: Open Tint*
      link: https://tint.hokutaka.dev/
      icon: external
      variant: minimal
---

Cerune is a statically typed, general-purpose programming language. The compiler records resolved names, expression types and evaluation order in a common intermediate representation, Cerune IR (HIR). Direct HIR execution, the virtual machine (VM) and native executables all follow the same language rules.

| Language design | What it determines |
| --- | --- |
| [Type system](/en/types/overview/) | Which values an expression can produce, which operations apply and how the compiler infers and checks types |
| [Programming paradigms](/en/paradigms/overview/) | How you express a computation, for example by updating variables, combining functions or arranging data |
| [Syntax profiles](/en/syntax/overview/) | Which spellings a project accepts when several forms express the same meaning |

For example, this program adds two integers and prints `42`.

```cerune
print(40 + 2);
```

[Compiler internals](/en/internals/overview/) shows how integer addition appears as `add.i64` in HIR and in VM instructions. In [Bytecode and VM execution](/en/guide/bytecode/), step through the instructions to see how the result reaches the output.

| Topic | Resources |
| --- | --- |
| Languages and compilers | [How Programming Languages Work](/en/how/overview/) · [Language Implementation Index](/en/internals/components/) |
| Syntax, types and functions | [Language reference](/en/reference/overview/) · [Standard modules](/en/reference/standard-library/) |
| Execution, testing and distribution | [CLI](/en/cli/overview/) · [Projects](/en/guide/projects/) · [Execution traces and failures](/en/cli/trace/) |
| Comparing approaches | [Examples](/en/examples/overview/) · [Search and aggregation](/en/examples/recipes/) · [Results and error handling](/en/reference/results/) |
| I/O and computation | [External connections and asynchronous I/O](/en/reference/io/) · [Drawing and events](/en/guide/drawing/) · [Parallel computation](/en/guide/compute/) |
| Availability | [Roadmap](/en/guide/roadmap/) · [Development reference](/en/reference/development/) |

[Changes in v0.13.0](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/distribution/v0.13.0-notes.en.md) · [Language specification](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.en.md) · [CLI reference](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/cli.en.md)
