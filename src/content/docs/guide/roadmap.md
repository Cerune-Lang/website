---
title: ロードマップ
description: v0.13.0 の文字列検索、プロジェクトの整形、保存したアプリの配布を試します。
---

## v0.13.0 で試す

[OS ごとの導入手順](/guide/getting-started/)に沿って、時刻表から「港」を含む行を探します。

```sh
cerune run examples/matching_rows.ceru
```

[本体のサンプル](/guide/getting-started/#本体のサンプル)を取得したディレクトリで実行すると、行の添字は `[1, 3, 4]`、末尾3行の中では `[1, 2]`、検索欄が空のときは `[]` になります。

| 確かめたいこと | 試し方 |
| --- | --- |
| 宣言の書き方をそろえるには | [プロジェクトの指定で整形する](/guide/projects/#宣言の書き方をそろえる) |
| 保存したアプリを渡すには | [IR をフォルダーにまとめて配布前に調べる](/cli/overview/#run-image) |
| 名前が文字の途中で切れていたらどうするか | [UTF-8 の範囲を調べる](/reference/results/) |
| 同じ関数で基準値を変えて数えられるか | [クロージャを渡す](/reference/functions/) |
| ループのどの計算を1回に減らせるか | [SSA で移動した命令を調べる](/internals/ssa/) |
| 色の成分ごとに計算をたどる | [色を混ぜて並列計算を試す](/guide/compute/) |
| GPU と CPU で同じ波を描けるか | [Waves の画素と所要時間を比較する](/examples/gallery/) |
| Git の処理中も画面を操作できるか | [選択する行を変える、処理を中断する](/reference/io/) |
| 相手が途中で送信を終えたらどうなるか | [受け取った分を調べる](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/network/async_echo.ceru) |

[リリースノート](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/distribution/v0.13.0-notes.ja.md) · [コンパイラの配布目録と SHA-256](https://github.com/Cerune-Lang/Cerune/releases/download/v0.13.0/dist-manifest.json) · [実機の確認状況](https://github.com/Cerune-Lang/Cerune/issues/472)

## v0.14.0 に向けて開発中の機能

[開発版の例](/examples/preview/)では、荷物の重さをループと `map`・`fold` で集計します。字下げによるブロックの書き方や、整数の先頭にゼロを補う方法も試せます。

## これまでの変更

- [v0.12.0](https://github.com/Cerune-Lang/Cerune/blob/v0.12.0/docs/distribution/v0.12.0-notes.ja.md) で、途中で切れた UTF-8 の検出、クロージャ、IR と VM 命令の保存に対応しました。[v0.12.0 からの更新](/guide/getting-started/#更新と削除)
- [v0.11.0](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/docs/distribution/v0.11.0-notes.ja.md) で WGSL の生成、CPU と GPU の計算結果の照合、定数式の置換に対応しました。[v0.11.0 の配布目録](https://github.com/Cerune-Lang/Cerune/releases/download/v0.11.0/dist-manifest.json)
- [v0.10.0](https://github.com/Cerune-Lang/Cerune/blob/v0.10.0/docs/distribution/v0.10.0-notes.ja.md) で GPU 描画と非同期入出力を導入しました。[v0.10.0 の配布目録](/releases/v0.10.0/dist-manifest.json)
- [v0.9.2](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/docs/distribution/v0.9.2-notes.ja.md) で再生区間の選択、ドラッグの取消、連続した RGB 出力に対応しました。
- [v0.9.1](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/docs/distribution/v0.9.1-notes.ja.md) で Linux と macOS の GUI、オフラインで導入できるキットを加えました。
- [v0.9.0](https://github.com/Cerune-Lang/Cerune/blob/v0.11.0/docs/distribution/v0.9.0-notes.ja.md) で GUI、2D・3D 描画と CPU レンダリングを導入しました。

## 次に取り組むこと

| 版 | 試すこと |
| --- | --- |
| 今後の 0.x | 旧版で作ったアプリの出力と停止位置を、新しい版でも照合する。ファイルや子プロセスを使う事例を増やす。 |
| v1.0.0 | 言語仕様と公開 API の互換性を定め、旧版のプロジェクトを継続して試験する。 |

各版の計画は実測と利用例をもとに更新します。[本体のロードマップ](https://github.com/Cerune-Lang/Cerune/blob/master/docs/design/language-roadmap.ja.md)で、公開の判断材料と並行して進める研究を確認できます。
