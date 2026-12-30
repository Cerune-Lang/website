# Cerune Docs

This repository builds the documentation site for [Cerune](https://github.com/Cerune-Lang/Cerune).

[日本語](https://cerune.hokutaka.dev/) · [English](https://cerune.hokutaka.dev/en/)

## Install Cerune v0.13.0

Use the [getting started guide](https://cerune.hokutaka.dev/en/guide/getting-started/) for the Windows x64 installer or the Linux x64, Linux ARM64 and Apple Silicon kits. It covers checksums, `PATH`, running a program, creating a project and upgrading from v0.12.0. [Release downloads](https://github.com/Cerune-Lang/Cerune/releases/tag/v0.13.0) · [Release notes](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/distribution/v0.13.0-notes.en.md)

## Work on the website

- Built with Astro, Starlight, and the Ion theme.
- Japanese at `/`, English at `/en/`.
- Language specifications and implementation limitations stay **only** in the [Cerune repository](https://github.com/Cerune-Lang/Cerune/tree/master/docs).
- Canonical runnable code lives in [Cerune/examples](https://github.com/Cerune-Lang/Cerune/tree/master/examples).
- [Tint*](https://tint.hokutaka.dev/) runs Cerune in the browser.

### Run locally

The website build requires Node.js 22.23.4+ (Node.js 24 recommended).

```sh
npm ci
npm run dev
npm run verify
```

Stop the development server with Ctrl+C before running `npm run verify` in the same terminal. This checks Astro, builds `dist/`, then checks the Japanese and English pages and internal links. PRs run the same command. On `main`, Pages publishes the verified files from a single build.

## Updating the build dependencies

Ion 2.4.1 requests Iconify Tools 4 while Astro Icon already uses 5. The first npm override selects Tools 5.0.14 for both.

SVGO 4.1.0 requests css-select 6, which requires domutils 3. The override for this SVGO version selects css-select 7.0.0 and css-what 8.1.0 so the lockfile can use domutils 4.1.2. See the [upstream change](https://github.com/svg/svgo/pull/2357).

When Ion or SVGO changes, try removing the corresponding override. Regenerate the lockfile, then run `npm ci`, `npm audit` and `npm run verify`. Compare the rendered icons and the VM walkthrough in both languages before merging.

## Editorial rules

1. Do not copy full specifications from the primary repository.
2. Keep explanations short, beginner-friendly, and link to the relevant authoritative documents.
3. Do not claim unsupported features work. Check the Cerune version and source before writing.
4. Prefer links to canonical examples over maintaining duplicate code blocks.
5. Maintain Japanese and English versions of the same topic.
6. A future CI improvement can check tracked upstream files for changes and flag potentially stale explanations.

## Deployment

The site is published to **GitHub Pages** from the `main` branch by
[`deploy.yml`](.github/workflows/deploy.yml). The public URL is
[cerune.hokutaka.dev](https://cerune.hokutaka.dev/).

The owner must enable GitHub Pages, set the custom domain and create a DNS CNAME
record once. See **[docs/deployment.md](docs/deployment.md)** for the exact steps.
DNS and GitHub Pages settings are not changed by the workflow.

## Code highlighting

Cerune code blocks use the [TextMate grammar from Cerune-vscode](https://github.com/Cerune-Lang/Cerune-vscode/blob/c1b13a758f887c7caf12c396327029c8afe33342/syntaxes/cerune.tmLanguage.json).
To update it, copy the grammar and its [MIT license](vendor/cerune-vscode/LICENSE) from the same commit into `vendor/cerune-vscode/`, and update the link above. Run `npm run build -- --force` to regenerate highlighting even on pages whose text has stayed the same. Then run `npm run verify` and check the code samples in both languages.

## License

The site has no general license for its text and code. Confirm licensing before accepting outside contributions.

**One Star** (film and poster) features a character based on an original illustration © Hokutaka. Generative AI assisted in creating the character artwork. The claim covers the original illustration and human contributions only to the extent protected by applicable law. It does not extend automatically to the generated images as a whole.

## Short films

The Japanese and English gallery pages share the two finished videos and their posters in `public/films`. Cerune’s READMEs link to `#one-star` and `#rings`. Keep those IDs and poster URLs stable. Only playback files belong here. Source artwork, working files and render caches stay with the production team.

## Refreshing the gallery

The images and WebAssembly program in public/gallery come from [Cerune v0.9.0](https://github.com/Cerune-Lang/Cerune/tree/v0.9.0/examples/gallery) under the [MIT license](public/gallery/LICENSE-MIT.txt). Run these commands from the Cerune root with WABT installed. Copy bloom.wasm and the displayed PNGs from examples/gallery/images into public/gallery.

```sh
cerune emit-wat examples/gallery/bloom.ceru -o target/bloom.wat
wat2wasm target/bloom.wat -o target/bloom.wasm
```

For each slider value from 0 to 12, compare the two output frames with Native using four lines of input (V, 3, the value, Q). Update the SHA-256 values in scripts/check-gallery.mjs after comparison. Run npm run verify to check both languages and the 13 drawings.
