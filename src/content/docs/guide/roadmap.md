---
title: ロードマップ
description: v0.12.0 の入力処理とプログラムの保存を試し、今後の検証項目を確認します。
---

## v0.12.0 で試す

Windows・Linux・macOS 向けの[配布キット](/guide/getting-started/)で試せます。

| 確かめたいこと | 試し方 |
| --- | --- |
| 名前が文字の途中で切れていたらどうするか | [UTF-8 の範囲を調べる](/reference/results/) |
| 保存した命令から実行できるか | [カウンタを IR と VM 命令で保存する](/cli/overview/#run-image) |
| 同じ関数で基準値を変えて数えられるか | [クロージャを渡す](/reference/functions/) |
| ループのどの計算を1回に減らせるか | [SSA で移動した命令を調べる](/internals/ssa/) |
| 色の成分ごとに計算をたどる | [色を混ぜて並列計算を試す](/guide/compute/) |
| GPU と CPU で同じ波を描けるか | [Waves の画素と所要時間を比較する](/examples/gallery/) |
| Git の処理中も画面を操作できるか | [選択する行を変える、処理を中断する](/reference/io/) |
| 相手が途中で送信を終えたらどうなるか | [受け取った分を調べる](https://github.com/Cerune-Lang/Cerune/blob/v0.12.0/examples/network/async_echo.ceru) |

[リリースノート](https://github.com/Cerune-Lang/Cerune/blob/v0.12.0/docs/distribution/v0.12.0-notes.ja.md) · [コンパイラの配布目録と SHA-256](https://github.com/Cerune-Lang/Cerune/releases/download/v0.12.0/dist-manifest.json) · [実機の確認状況](https://github.com/Cerune-Lang/Cerune/issues/472)

## これまでの変更

- [v0.11.0](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/docs/distribution/v0.11.0-notes.ja.md) で WGSL の生成、CPU と GPU の計算結果の照合、定数式の置換に対応しました。[v0.11.0 の配布目録](https://github.com/Cerune-Lang/Cerune/releases/download/v0.11.0/dist-manifest.json)
- [v0.10.0](https://github.com/Cerune-Lang/Cerune/blob/v0.10.0/docs/distribution/v0.10.0-notes.ja.md) で GPU 描画と非同期入出力を導入しました。[v0.10.0 の配布目録](/releases/v0.10.0/dist-manifest.json)
- [v0.9.2](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/docs/distribution/v0.9.2-notes.ja.md) で再生区間の選択、ドラッグの取消、連続した RGB 出力に対応しました。
- [v0.9.1](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/docs/distribution/v0.9.1-notes.ja.md) で Linux と macOS の GUI、オフラインで導入できるキットを加えました。
- [v0.9.0](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/docs/distribution/v0.9.0-notes.ja.md) で GUI、2D・3D 描画と CPU レンダリングを導入しました。

## 次に取り組むこと

| 版 | 試すこと |
| --- | --- |
| 今後の 0.x | 保存したアプリで入力、ファイル操作、子プロセスの実行を試す。旧版で作成したプロジェクトの移行を検証する。 |
| v1.0.0 | 言語仕様と公開 API の互換性を定め、旧版のプロジェクトを継続して試験する。 |

各版の計画は実測と利用例をもとに更新します。[本体のロードマップ](https://github.com/Cerune-Lang/Cerune/blob/master/docs/design/language-roadmap.ja.md)で、公開の判断材料と並行して進める研究を確認できます。
