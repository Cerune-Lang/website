# Cerune Docs

The secondary, reader-friendly documentation website for [Cerune](https://github.com/Cerune-Lang/Cerune).

[日本語](https://cerune.hokutaka.dev/) · [English](https://cerune.hokutaka.dev/en/)

- Built with Astro, Starlight, and the Ion theme.
- Japanese at `/`, English at `/en/`.
- Language specifications and implementation limitations stay **only** in the [Cerune repository](https://github.com/Cerune-Lang/Cerune/tree/master/docs).
- Canonical runnable code lives in [Cerune/examples](https://github.com/Cerune-Lang/Cerune/tree/master/examples).
- [Tint](https://tint.hokutaka.dev/) is the playground.

## Run locally

Requires Node.js 22.12+ (Node.js 24 recommended).

```sh
npm ci
npm run dev
npm run verify
```

Stop the development server with Ctrl+C before running `npm run verify` in the same terminal. This checks Astro, builds `dist/`, then checks the Japanese and English pages and internal links. PRs run the same command. On `main`, Pages publishes the verified files from a single build.

## Updating the build dependencies

Ion 2.4.1 requests Iconify Tools 4 while Astro Icon already uses 5. The npm overrides use the same Tools 5 release for both and select css-what 8.1.0 under SVGO 4.1.0. These choices remove the older archive readers and selector parser from the build.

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

Cerune code blocks use the [TextMate grammar from Cerune-vscode](https://github.com/Cerune-Lang/Cerune-vscode/blob/92bece67565c9d01b9db28ad5d2c3cae40ac6891/syntaxes/cerune.tmLanguage.json).
To update it, copy the grammar and its [MIT license](vendor/cerune-vscode/LICENSE) from the same commit into `vendor/cerune-vscode/`, update the link above and verify the code samples.

## License

Site copy and source code are not assigned a new license by this initial scaffold. Decide the site's license before accepting outside contributions.
