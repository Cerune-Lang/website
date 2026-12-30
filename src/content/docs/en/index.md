---
title: Cerune Docs
description: Run a Cerune program and trace its calculations and diagnostics back to source.
template: splash
hero:
  title: Cerune Docs
  tagline: Run one program four ways and follow a source expression down to its instructions.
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

Cerune is an experimental, statically typed programming language. You can run intermediate representations directly, compare the results with the VM and trace instructions back to their source. Where does this addition take place?

```cerune
print(40 + 2);
```

The output is **42**. [Follow the compilation](/en/internals/overview/) to find `add.i64` in the intermediate representation and the VM instructions.

| Task | Guide |
| --- | --- |
| Explore language rules, compilation and testing through a price calculation | [How Programming Languages Work](/en/how/overview/) |
| Look up terms such as lexer and SSA and find their implementation | [Language Implementation Index](/en/internals/components/) |
| Check the type of a reading from a scale before passing it to a function | [Type system](/en/types/overview/) |
| Compare results and memory use for different ways of counting parcels | [Programming paradigms](/en/paradigms/overview/) |
| Choose how to write declarations and conditions and format the code | [Syntax Profiles](/en/syntax/overview/) |
| See when 42 reaches the output | [Step through 11 VM instructions](/en/guide/bytecode/) |
| Handle a truncated UTF-8 name | [Read a packet and check the result](/en/reference/results/) |
| Save a program and run it again | [Build and load IR or VM instructions](/en/cli/overview/#run-image) |
| Find the first shelf running low | [Compare a loop, recursion and a closure](/en/examples/recipes/) |
| Understand types and copying | [Language reference](/en/reference/overview/) |
| Name an app and test its input and output | [Projects](/en/guide/projects/) |
| Find functions for text, numbers and time | [Standard modules](/en/reference/standard-library/) |
| Locate the call where a calculation stopped | [Inspect a recorded failure](/en/cli/trace/) |
| Run, inspect and build | [CLI](/en/cli/overview/) |
| Read slices and call C functions | [Examples](/en/examples/overview/) |
| Respond to input with graphics | [Drawing and events](/en/guide/drawing/) |
| Compare CPU and GPU frames or cancel an operation | [Graphics](/en/examples/gallery/) · [Asynchronous I/O](/en/reference/io/) |
| Follow four color channels from source to GPU | [Parallel color mixing](/en/guide/compute/) |
| Compare released and planned features | [Roadmap](/en/guide/roadmap/) |

[Changes in v0.13.0](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/distribution/v0.13.0-notes.en.md) · [Language specification](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.en.md) · [CLI reference](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/cli.en.md)
