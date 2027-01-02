# Cerune Docs

This repository builds the documentation site for [Cerune](https://github.com/Cerune-Lang/Cerune).

[日本語](https://cerune.hokutaka.dev/) · [English](https://cerune.hokutaka.dev/en/)

## Install Cerune v0.13.0

Use the [getting started guide](https://cerune.hokutaka.dev/en/guide/getting-started/) for the Windows x64 installer or the Linux x64, Linux ARM64 and Apple Silicon kits. It covers checksums, `PATH`, running a program, creating a project and upgrading from v0.12.0. [Release downloads](https://github.com/Cerune-Lang/Cerune/releases/tag/v0.13.0) · [Release notes](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/distribution/v0.13.0-notes.en.md)

## Explore the guides

The guides cover Cerune v0.13.0 and identify features that require the development compiler.

| Topic | English | 日本語 |
| --- | --- | --- |
| Language rules, compilation, execution and verification | [How Programming Languages Work](https://cerune.hokutaka.dev/en/how/overview/) | [プログラミング言語の仕組み](https://cerune.hokutaka.dev/how/overview/) |
| Types, inference and type checking | [Type system](https://cerune.hokutaka.dev/en/types/overview/) | [型システム](https://cerune.hokutaka.dev/types/overview/) |
| Programming styles and their effects on execution and memory use | [Programming paradigms](https://cerune.hokutaka.dev/en/paradigms/overview/) | [プログラミングパラダイム](https://cerune.hokutaka.dev/paradigms/overview/) |
| Source notation, project rules and formatting | [Syntax profiles](https://cerune.hokutaka.dev/en/syntax/overview/) | [構文プロファイル](https://cerune.hokutaka.dev/syntax/overview/) |
| Compiler components, inputs, outputs and source files | [Language Implementation Index](https://cerune.hokutaka.dev/en/internals/components/) | [言語処理系の構成要素索引](https://cerune.hokutaka.dev/internals/components/) |
| The 51 bundled modules by purpose and their source code | [Standard modules](https://cerune.hokutaka.dev/en/reference/standard-library/) | [標準モジュール一覧](https://cerune.hokutaka.dev/reference/standard-library/) |

The [v0.14.0 preview](https://cerune.hokutaka.dev/en/examples/preview/) explains how to build the development compiler to try indented blocks, `array_empty` and other upcoming features.

## Work on the website

- Built with Astro, Starlight, and the Ion theme.
- Japanese at `/`, English at `/en/`.
- See the [v0.13.0 language reference](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/reference/language.en.md) for the rules behind the examples.
- Larger programs and their supporting files live in [Cerune/examples](https://github.com/Cerune-Lang/Cerune/tree/v0.13.0/examples).
- [Tint*](https://tint.hokutaka.dev/) runs Cerune in the browser.

### Run locally

The website build requires Node.js 22.23.4+ (Node.js 24 recommended).

```sh
npm ci
npm run dev
npm run verify
```

Stop the development server with Ctrl+C before running `npm run verify` in the same terminal. Pull requests run the same checks. On `main`, Pages publishes the verified files from a single build.

### What the site checks

`npm run verify` runs `astro check`, builds `dist/` and runs two scripts.

- [Page checks](scripts/check-pages.mjs) cover translation pairs, links and anchors within the site, links from this README to the site and the published v0.10.0 release manifest. They compare named Cerune files between translations and check lines starting with the `cerune` command on pages without command blocks under test.
- In `how/`, `types/`, `paradigms/` and `syntax/`, each repeated filename must have the same source in every chapter. This includes `price.ceru` and `receipt.ceru`. These checks also compare TOML, JSON, SQL, `sh` and `powershell` commands and the `text` output blocks that follow them between languages. You can translate full-line shell comments and the prose between output excerpts.
- [Gallery checks](scripts/check-gallery.mjs) run the bundled Bloom WebAssembly program for all 13 slider positions.

### Check examples with Cerune

The page checks compare source text. To verify behavior, save `price.ceru` and `label.ceru` from the guides above in the same directory and run these commands there.

```sh
cerune --version
cerune run price.ceru
cerune run label.ceru
```

With `cerune 0.13.0`, the first program prints `14`. The second prints `shelf=007` and then `7`. Try the edits in each guide too. Changing the calculation to `(2 + units) * 3` gives `18`. Replacing `007` with `A07` prints `shelf=A07` and then `bad label`.

### Maintain the implementation index

Each entry in `src/data/implementation/` pairs Japanese and English descriptions under one ID. Keep IDs stable so links from lessons still work. When updating the Cerune tag in `src/components/ImplementationIndex.astro`, check every linked file and line range against the new tag. The build checks related terms and guide links in both languages.

### Check the language guide

The guide covers language design and semantics, the front end, middle end, back end, execution models and runtimes, then observability and verification. Follow the four-item and five-item orders through the [interactive branch diagram](https://cerune.hokutaka.dev/en/how/flow/). The two totals are 14 and 12.

To run the [lesson checks](scripts/check-lessons.mjs), pass the path to the **v0.13.0** executable. The website build needs only Node.js and npm.

```sh
node scripts/check-lessons.mjs /path/to/cerune
```

The check reads the Japanese and English listings and runs the selected v0.13.0 examples on HIR, MIR, SSA and the bytecode VM. It tests type errors, project rules, formatting and CPU computation with one and two workers. It checks output and exit status, the locations and causes of stops, selected traces and the two examples of constant folding. It also compares the [VM walkthrough](src/content/docs/en/internals/vm.md#field-access-and-update-expressions) in both languages with the bytecode for `pack` and runs the parcel example with a zero-byte array limit. The [receipt exercise](https://cerune.hokutaka.dev/en/how/verification/) compares an allocation that fits exactly with one that exceeds the limit by one byte.

After editing a compiler excerpt, compare it with the corresponding `emit-` command. The native link example needs the target toolchain described in [Object files and linking](https://cerune.hokutaka.dev/en/how/linking/).

### Check the development examples

The [syntax profile comparison](https://cerune.hokutaka.dev/en/syntax/playground/) uses the `review.ceru` listing from the development reference in [Japanese](src/content/docs/reference/development.mdx) and [English](src/content/docs/en/reference/development.mdx). Build the compiler at the [commit used for the development examples](src/content/docs/en/examples/preview.md#run-the-development-compiler-from-source). Look for `examples/reachable_blocks.ceru` and `examples/layer_chain.ceru` in the checkout. Check that `cerune --help` lists `repl syntax show`. From the website root, pass the executable to both checks.

```sh
node scripts/check-profiles.mjs /path/to/cerune
node scripts/check-parcels.mjs /path/to/cerune /path/to/Cerune-source
```

[Profile checks](scripts/check-profiles.mjs) verify that the listings match and `fmt` agrees with `project fmt`. For all 243 combinations, the checks format each result again and run the program. This example yields 48 distinct versions of the source. They also apply the settings from the project walkthrough and run `project check` and `project run review` before and after switching styles. Append `--write` to refresh the [recorded lines](src/components/review-profiles.json) after editing both listings. Inspect the diff and run the check again. The browser combines these lines locally.

The profile script also runs the following examples.

- It uses a temporary settings directory for [the REPL lesson](https://cerune.hokutaka.dev/en/syntax/overview/#choose-the-spellings-for-your-repl). It checks the defaults, partial updates, reset and the line and column of an omitted `infer` at `:run` and at end of input.

- It runs `scalar_positions.ceru`, compares the output with the article and checks the interactive byte reader against `next` at all 19 offsets from −1 to 17.
- It runs [`column.ceru`](https://cerune.hokutaka.dev/en/reference/development/#generic-function-values) with four and three columns on all four routes. It checks the byte ranges of the reference, each type and length argument, and the direct call in `emit-ir`.
- It runs [`packing_weight.ceru`](https://cerune.hokutaka.dev/en/reference/development/#function-values-that-borrow-arguments) with two ranges and only 24 bytes for the three input weights. It also checks that omitting `borrow` points to `item` before the program prints anything.
- It compares [a search that borrows one row at a time](https://cerune.hokutaka.dev/en/reference/collections/#borrowing-and-copying-rows-during-a-search) with one that copies each row. It checks the result at 32 and 56 bytes respectively, plus the stop location one byte below each limit.
- It runs [the product recall example](https://cerune.hokutaka.dev/en/reference/collections/#borrowing-both-the-row-and-the-query) on HIR, MIR, SSA and the VM. The two searches complete with a 56-byte array limit when they borrow the query and 88 bytes when they copy it. The checks include a query with no matches and a limit one byte below each minimum.
- It runs [`keys.ceru`](https://cerune.hokutaka.dev/en/reference/development/#matching-and-extracting-keys) on all four routes. The first file, the matching range and the last declaration each have their own expected result. Passing a predicate to binary search must produce a diagnostic at the argument before any output.
- It runs [`stock.ceru`](https://cerune.hokutaka.dev/en/reference/development/#maps-and-sets) and its variations for shipping one item and checking duplicate IDs on HIR, MIR, SSA and the bytecode VM. Each run checks the warehouse lookups, the result at the entry limit and the copy retained after removal. With the array heap limited to zero bytes, the script also checks that all four routes stop in the map module before printing anything.
- It checks [the eight steps of `task_deque.ceru`](https://cerune.hokutaka.dev/en/reference/development/#double-ended-queues) against the slot index, array contents and cursor after each operation on all four routes. It also runs the exercise that adds every task at the back. Both versions use a zero-byte limit for dynamic arrays.
- It runs [`visited.ceru`](https://cerune.hokutaka.dev/en/reference/collections/#tracking-visits-with-a-bitset) on all four routes. The checks cover IDs 63 and 64, a repeat visit, increasing the size from 65 to 66, a spare bit retained after insertion and removal, a short array and an out-of-range ID.
- It runs [`warehouse_counts.ceru`](https://cerune.hokutaka.dev/en/reference/collections/#hash-indexes-and-key-equality) on the same four routes, checking insertion order, search slots, hash collisions, a full table and rejection of a key that fails its own equality test.

[Parcel checks](scripts/check-parcels.mjs) run the [memory comparison](https://cerune.hokutaka.dev/en/paradigms/compare/) at every array limit from 0 through 48 bytes on all four routes. They compare output and stop locations with the [diagram data](src/components/parcel-limits.json) and use a trace for each state to verify the number of predicate calls. The script uses `emit-sources` to locate the expression that stopped in the compiler’s copy of `collections_transform.ceru`. It runs the `parcel_check.ceru` listing with a zero-byte array limit, checks the first error and tries both a corrected weight and an empty slice.

With the optional second argument, it also reads `examples/parcel_columns.ceru` from that checkout, compares the borrowed and by-value versions at 39, 40, 55 and 56 bytes, and checks that a length mismatch returns both lengths before the first call to the combining function. It checks `shape_product.ceru` at zero bytes and `layer_chain.ceru` at 215 and 216 bytes. Use the same revision for the compiler and examples so the sources match.

The site build itself only needs Node.js and npm.

## Updating the build dependencies

Ion 2.4.1 requests Iconify Tools 4 while Astro Icon already uses 5. The first npm override selects Tools 5.0.14 for both.

SVGO 4.1.0 requests css-select 6, which requires domutils 3. The override for this SVGO version selects css-select 7.0.0 and css-what 8.1.0 so the lockfile can use domutils 4.1.2. See the [upstream change](https://github.com/svg/svgo/pull/2357).

When Ion or SVGO changes, try removing the corresponding override. Regenerate the lockfile, then run `npm ci`, `npm audit` and `npm run verify`. Compare the rendered icons and the VM walkthrough in both languages before merging.

## Editorial rules

1. Keep explanations short and beginner-friendly. Link to the full specification for the Cerune version you describe.
2. Give small runnable examples a filename in the opening fence, such as `cerune title="price.ceru"`. Link to the upstream example when readers need extra files.
3. Keep Japanese and English pages in sync, including commands and expected output.
4. Check feature availability against the release or development build used for the example.

## Deployment

The site is published to **GitHub Pages** from the `main` branch by
[`deploy.yml`](.github/workflows/deploy.yml). The public URL is
[cerune.hokutaka.dev](https://cerune.hokutaka.dev/).

The owner must enable GitHub Pages, set the custom domain and create a DNS CNAME
record once. See **[docs/deployment.md](docs/deployment.md)** for the exact steps.
DNS and GitHub Pages settings are not changed by the workflow.

## Code highlighting

Cerune code blocks use the [TextMate grammar from Cerune-vscode](https://github.com/Cerune-Lang/Cerune-vscode/blob/5c1d2c1a92184e31b47c0de9dac9a2ee20a5e7b1/syntaxes/cerune.tmLanguage.json).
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
