---
title: ロードマップ
description: GPU 向けのコードを生成し、CPU の結果と比べる方法と v1.0.0 までの計画。
---

## v0.11.0 で試す

Windows・Linux・macOS 向けの[配布キット](/guide/getting-started/)で試せます。

| 確かめたいこと | 試し方 |
| --- | --- |
| 色の成分ごとに計算をたどる | [色を混ぜて並列計算を試す](/guide/compute/) |
| GPU と CPU で同じ波を描けるか | [Waves の画素と所要時間を比較する](/examples/gallery/) |
| Git の処理中も画面を操作できるか | [選択する行を変える、処理を中断する](/reference/io/) |
| 相手が途中で送信を終えたらどうなるか | [受け取った分を調べる](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/examples/network/async_echo.ceru) |

[リリースノート](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/docs/distribution/v0.11.0-notes.ja.md) · [コンパイラの配布目録と SHA-256](https://github.com/Cerune-Lang/Cerune/releases/download/v0.11.0/dist-manifest.json) · [実機の確認状況](https://github.com/Cerune-Lang/Cerune/issues/472)

## これまでの変更

- [v0.10.0](https://github.com/Cerune-Lang/Cerune/blob/v0.10.0/docs/distribution/v0.10.0-notes.ja.md) で GPU 描画と非同期入出力を導入しました。[v0.10.0 の配布目録](/releases/v0.10.0/dist-manifest.json)
- [v0.9.2](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/docs/distribution/v0.9.2-notes.ja.md) で再生区間の選択、ドラッグの取消、連続した RGB 出力に対応しました。
- [v0.9.1](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/docs/distribution/v0.9.1-notes.ja.md) で Linux と macOS の GUI、オフラインで導入できるキットを加えました。
- [v0.9.0](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/docs/distribution/v0.9.0-notes.ja.md) で GUI、2D・3D 描画と CPU レンダリングを導入しました。

## 次に取り組むこと

| 版 | 試すこと |
| --- | --- |
| v0.12.0 | 実際のアプリ開発で必要になったツール、標準ライブラリ、言語機能を充実させる。 |
| v1.0.0 | 言語仕様と公開 API の互換性を定め、旧版のプロジェクトを継続して試験する。 |

各版の計画は実測と利用例をもとに更新します。[本体のロードマップ](https://github.com/Cerune-Lang/Cerune/blob/master/docs/design/language-roadmap.ja.md)で、公開の判断材料と並行して進める研究を確認できます。
