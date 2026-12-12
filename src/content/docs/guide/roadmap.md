---
title: ロードマップ
description: Cerune v0.9.0 で試せる描画、開発中の v0.9.1 と v1.0.0 までの計画。
---

## v0.9.0 で試す

[作品ギャラリー](/examples/gallery/)で花の角度を変え、描画命令を開いてみましょう。[公開版](https://github.com/Cerune-Lang/Cerune/releases/tag/v0.9.0)には Windows x64 用の GUI ツールと作例、CPU で描いた 8K の惑星と 4K のジュリア集合があります。

## v0.9.1 で取り組むこと

同じソースを Windows・Linux・macOS で動かし、キーを押してから画面が変わるまでを追います。実行経路ごとに入力と描画命令を比べ、同じフォントと表示条件で画素を照合します。

- **Windows** では公開版でウィンドウを開けます。日本語入力や複数ウィンドウの操作を改善します。
- **Linux** では[開発版の操作再生](https://github.com/Cerune-Lang/Cerune/blob/master/examples/gui/README.md)で PNG を作れます。次に Wayland、続いて X11 での表示と入力を試します。
- **macOS** では Intel と Apple Silicon の両方でコンパイラを実行済みです。GUI の描画と操作再生は今後の試験項目です。

[進捗表 #472](https://github.com/Cerune-Lang/Cerune/issues/472) で、実行器の速度、2D・3D 表現、Repolarium での操作試験を追えます。

## その先の計画

| 版 | 試すこと |
| --- | --- |
| v0.10.0 | GPU でも同じ図を描く。通信の応答を待つ間に画面を操作し、取消と完了の順を記録する。 |
| v0.11.0 | Cerune の式から GPU 向けの命令を生成し、並列計算や最適化の結果を元の計算と比べる。 |
| v0.12.0 | 実際のアプリ開発で必要になったツール、標準ライブラリ、言語機能を充実させる。 |
| v1.0.0 | 言語仕様と公開 API の互換性を定め、旧版のプロジェクトを継続して試験する。 |

各版の計画は実測と利用例をもとに更新します。[本体のロードマップ](https://github.com/Cerune-Lang/Cerune/blob/master/docs/design/language-roadmap.ja.md)で、公開の判断材料と並行して進める研究を確認できます。
