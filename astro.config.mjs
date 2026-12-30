import grammar from './vendor/cerune-vscode/cerune.tmLanguage.json' with { type: 'json' };
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { ion } from 'starlight-ion-theme';

export default defineConfig({
  site: 'https://cerune.hokutaka.dev',
  output: 'static',
  integrations: [
    starlight({
      title: 'Cerune Docs',
      description: 'Ceruneの言語機能、CLI、コンパイラ内部の解説。',
      expressiveCode: { shiki: { langs: [{ ...grammar, name: 'cerune' }] } },
      favicon: '/favicon.svg',
      defaultLocale: 'root',
      locales: {
        root: { label: '日本語', lang: 'ja' },
        en: { label: 'English', lang: 'en' },
      },
      social: [
        { icon: 'github', label: 'Cerune on GitHub', href: 'https://github.com/Cerune-Lang/Cerune' },
        { icon: 'external', label: 'Open Tint*', href: 'https://tint.hokutaka.dev/' },
      ],
      sidebar: [
        { label: 'はじめに', translations: { en: 'Getting Started' }, items: [{ slug: 'guide/getting-started' }, { slug: 'guide/bytecode' }, { slug: 'guide/compute' }, { slug: 'guide/projects' }, { slug: 'guide/roadmap' }] },
        { label: 'プログラミング言語の仕組み', translations: { en: 'How Programming Languages Work' }, items: [
          { slug: 'how/overview' },
          { label: '言語設計と意味論', translations: { en: 'Language design and semantics' }, items: [
            { slug: 'how/semantics' },
            { slug: 'how/types' },
            { slug: 'how/evaluation' },
          ] },
          { label: 'フロントエンド', translations: { en: 'Front end' }, items: [
            { slug: 'how/lexing' },
            { slug: 'how/parsing' },
            { slug: 'how/meaning' },
          ] },
          { label: 'ミドルエンド', translations: { en: 'Middle end' }, items: [
            { slug: 'how/ir' },
            { slug: 'how/flow' },
            { slug: 'how/optimization' },
          ] },
          { label: 'バックエンド', translations: { en: 'Back end' }, items: [
            { slug: 'how/code-generation' },
            { slug: 'how/linking' },
          ] },
          { label: '実行方式とランタイム', translations: { en: 'Execution models and runtimes' }, items: [
            { slug: 'how/execution' },
            { slug: 'how/runtime' },
          ] },
          { label: '可観測性と検証', translations: { en: 'Observability and verification' }, items: [
            { slug: 'how/observation' },
            { slug: 'how/verification' },
          ] },
        ] },
        { label: '型システム', translations: { en: 'Type System' }, collapsed: true, items: [
          { slug: 'types/overview' },
          { slug: 'types/compounds' },
          { slug: 'types/functions' },
          { slug: 'types/ownership' },
        ] },
        { label: 'プログラミングパラダイム', translations: { en: 'Programming Paradigms' }, collapsed: true, items: [
          { slug: 'paradigms/overview' },
          { slug: 'paradigms/functions' },
          { slug: 'paradigms/objects' },
          { slug: 'paradigms/data' },
          { slug: 'paradigms/concurrency' },
          { slug: 'paradigms/compare' },
        ] },
        { label: '構文プロファイル', translations: { en: 'Syntax Profiles' }, collapsed: true, items: [
          { slug: 'syntax/overview' },
          { slug: 'syntax/projects' },
          { slug: 'syntax/formatting' },
          { slug: 'syntax/playground' },
        ] },
        { label: '言語リファレンス', translations: { en: 'Language Reference' }, items: [{ slug: 'reference/overview' }, { slug: 'reference/types' }, { slug: 'reference/operators' }, { slug: 'reference/numeric-conversions' }, { slug: 'reference/strings' }, { slug: 'reference/variables' }, { slug: 'reference/constants' }, { slug: 'reference/functions' }, { slug: 'reference/generics' }, { slug: 'reference/arrays' }, { slug: 'reference/tuples' }, { slug: 'reference/product-types' }, { slug: 'reference/enums-match' }, { slug: 'reference/control-flow' }, { slug: 'reference/modules' }, { slug: 'reference/results' }, { slug: 'reference/development' }] },
        { label: '標準ライブラリと実践', translations: { en: 'Standard Library in Practice' }, items: [
          { slug: 'reference/standard-library' },
          { slug: 'reference/math' },
          { slug: 'reference/collections' },
          { slug: 'reference/bytes' },
          { slug: 'reference/io' },
          { slug: 'guide/connections' },
          { slug: 'reference/ffi' },
          { slug: 'guide/testing' },
          { slug: 'guide/drawing' },
        ] },
        { label: 'CLI', items: [{ slug: 'cli/overview' }, { slug: 'cli/trace' }] },
        { label: 'コンパイラ内部', translations: { en: 'Compiler Internals' }, items: [{ slug: 'internals/overview' }, { slug: 'internals/components' }, { slug: 'internals/ir' }, { slug: 'internals/mir' }, { slug: 'internals/ssa' }, { slug: 'internals/vm' }, { slug: 'internals/lir-native' }] },
        { label: 'サンプル', translations: { en: 'Examples' }, items: [{ slug: 'examples/overview' }, { slug: 'examples/recipes' }, { slug: 'examples/preview' }, { slug: 'examples/gallery' }] },
      ],
      customCss: ['./src/styles/cerune.css'],
      // Starlight exposes each nested chapter as a keyboard-accessible disclosure.
      plugins: [ion({ overrides: { Sidebar: false } })],
    }),
  ],
});
