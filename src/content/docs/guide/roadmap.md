---
title: ロードマップ
description: 公開版と開発版で試せる機能を確認し、型・プログラミングパラダイム・構文プロファイルから始める開発計画を紹介します。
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

## 言語機能の開発順

同じ荷物を扱っていても、「どんな値を受け取れるか」「どの手順で数えるか」「どの表記を使うか」で、調べることが変わります。まず公開版と開発版で試せる書き方を比較し、次に必要な機能を選びます。

| 取り組むこと | 何を確かめるか |
| --- | --- |
| [型システム](/types/overview/)・[プログラミングパラダイム](/paradigms/overview/)・[構文プロファイル](/syntax/overview/) | 荷物の番号を取り違えたらどうなるか。重い荷物の[個数と一覧](/paradigms/compare/)では必要なメモリがどう変わるか。[表記を変えたとき](/syntax/playground/)も同じ答えになるか。 |
| [辞書 `Map` と集合 `Set`（開発版）](/reference/development/#倉庫番号で在庫を調べる) | 倉庫 11 は記録が 0 件、倉庫 12 は 2 件で増減が 0 個。[配列で求めた結果](/reference/collections/#倉庫ごとに入出庫を数える)と比べ、登録数が上限に達したときにどの値が残るかを確かめる。 |
| 型ごとに必要な操作 | 辞書のキーを比較する方法をどう指定すれば、比較できない値を渡したときに気付けるか。 |
| 同じ集計を複数の方法で書く | 判定関数を渡すとき、値から操作を呼ぶとき、列ごとにデータを持つときに、呼び出し先やコピー回数がどう変わるか。 |
| 表記の選択肢を広げる | よく使う表記を短くしても、評価の順番やエラーの原因をたどれるか。 |
| 周辺プロジェクトで試す | 例えば Repolarium の検索で、更新前後の結果、処理時間、メモリ使用量を比較する。 |

辞書と集合は開発版で試せる標準 API の候補です。型制約や追加の表記は検討中です。各版に含める機能は[本体の開発計画](https://github.com/Cerune-Lang/Cerune/blob/master/docs/design/language-roadmap.ja.md#開発の順序と完了の目安)に沿って、作例と試験の結果から決めます。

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
