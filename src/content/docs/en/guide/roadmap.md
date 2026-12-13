---
title: Roadmap
description: Generate WGSL, compare results with CPU execution and follow the plan to v1.0.0.
---

## Try v0.11.0

[Install the kit](/en/guide/getting-started/) for Windows, Linux or macOS.

| Question | Example |
| --- | --- |
| Follow four color channels from source to GPU | [Parallel color mixing](/en/guide/compute/) |
| Does the GPU draw the same wave as the CPU? | [Compare pixels and timings](/en/examples/gallery/) |
| Can I use the UI during a Git query? | [Switch repositories or cancel a scan](/en/reference/io/) |
| What if the peer closes early? | [Check the received prefix](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/examples/network/async_echo.ceru) |

[Release notes](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/docs/distribution/v0.11.0-notes.en.md) · [Compiler manifest and SHA-256 checksums](https://github.com/Cerune-Lang/Cerune/releases/download/v0.11.0/dist-manifest.json) · [Hardware checks](https://github.com/Cerune-Lang/Cerune/issues/472)

## Earlier releases

- [v0.10.0](https://github.com/Cerune-Lang/Cerune/blob/v0.10.0/docs/distribution/v0.10.0-notes.en.md) added GPU drawing and asynchronous I/O. [Compiler manifest for v0.10.0](/releases/v0.10.0/dist-manifest.json)
- [v0.9.2](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/docs/distribution/v0.9.2-notes.en.md) added timeline selection, drag cancellation and offline RGB frames.
- [v0.9.1](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/docs/distribution/v0.9.1-notes.en.md) brought native GUI packages to Linux and macOS and introduced offline installation.
- [v0.9.0](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/docs/distribution/v0.9.0-notes.en.md) introduced the GUI, 2D and 3D graphics, and CPU rendering.

## Next steps

| Version | What to try |
| --- | --- |
| v0.12.0 | Improve developer tools, standard libraries and language features based on application needs. |
| v1.0.0 | Define compatibility guarantees for the language and public APIs. Keep testing projects from previous releases. |

Measurements and application experience guide the plan. The [project roadmap](https://github.com/Cerune-Lang/Cerune/blob/master/docs/design/language-roadmap.en.md) describes how we evaluate releases and which research projects run in parallel.
