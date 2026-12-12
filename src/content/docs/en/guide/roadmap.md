---
title: Roadmap
description: Graphics you can try in Cerune v0.9.0, work on v0.9.1 and plans through v1.0.0.
---

## Try v0.9.0

Change the angle of the flower in the [gallery](/en/examples/gallery/) and open the drawing commands. The [release](https://github.com/Cerune-Lang/Cerune/releases/tag/v0.9.0) includes Windows x64 GUI tools and examples, plus an 8K planet and a 4K Julia set rendered on the CPU.

## Work on v0.9.1

We aim to run the same source on Windows, Linux and macOS and trace a key press through to the next frame. We compare input and drawing commands across routes, then check pixels with matching fonts and display settings.

- **Windows** users can open a window with the released tools. Upcoming work covers IME input and interaction across windows.
- **Linux** users can [replay recorded actions to PNG](https://github.com/Cerune-Lang/Cerune/blob/master/examples/gui/README.en.md) with a development build. The next step is interactive display and input on Wayland, followed by X11.
- **macOS** runs the compiler on Intel and Apple Silicon. We plan to add GUI rendering and replay tests on both.

[Track progress in #472](https://github.com/Cerune-Lang/Cerune/issues/472) on executor performance, 2D and 3D graphics, and testing with Repolarium.

## Later plans

| Version | What to try |
| --- | --- |
| v0.10.0 | Draw the same figure on a GPU. Interact with a view during a network request and trace the order of cancellation and completion. |
| v0.11.0 | Generate GPU instructions from Cerune expressions. Compare parallel and optimized results with the original calculation. |
| v0.12.0 | Improve developer tools, standard libraries and language features based on application needs. |
| v1.0.0 | Define compatibility guarantees for the language and public APIs. Keep testing projects from previous releases. |

Measurements and application experience guide the plan. The [project roadmap](https://github.com/Cerune-Lang/Cerune/blob/master/docs/design/language-roadmap.en.md) describes how we evaluate releases and which research projects run in parallel.
