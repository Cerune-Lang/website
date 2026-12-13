---
title: 入出力と外部接続
description: 引数、標準入力、ファイル、子プロセス、TCP と SQLite の例。
---

## 起動引数と標準入力

```sh
cerune run examples/arguments/list.ceru -- one two
```

`--` 以降の `one` と `two` が [`std:env` の例](https://github.com/Cerune-Lang/Cerune/blob/v0.10.0/examples/arguments/list.ceru)に渡ります。`arg_count()` は 2、各引数は3バイトです。

[行入力の例](https://github.com/Cerune-Lang/Cerune/blob/v0.10.0/examples/stdin/lines.ceru)は `flush();` で案内を出してから `io::read_line(64)` を呼びます。上限は LF や CRLF を含めて64バイトです。Windows ではファイルかパイプから入力してください。

| 入力の順番 | 結果 |
| --- | --- |
| 空行（LF） | `Line` · 1 byte |
| 改行のない最後の `Hi` | `Line` · 2 bytes |
| 次の読取り | `End` |

## ファイルと子プロセス

`work` は新しいディレクトリ名にします。

```sh
mkdir work
cerune run examples/files/roundtrip.ceru --file-root work
cerune run examples/process_execution/unconfigured.ceru
```

1つ目の例は `std:fs` で `work/sample.txt` を新規作成し、読み直して `true` と `16` を表示します。日本語、NUL、CR/LF、結合文字を含む16バイトです。同じ名前があると保存時に停止します。バイナリには `std:fs::bytes` の `read_bytes` と `write_bytes_new` が使えます。

2つ目は `std:process::run` の接続を指定せず実行します。登録がないため `Unconfigured` が返り、呼出し側は `continued` と表示します。実行対象は起動時に `--process-config` で登録します。

## TCP で受け取り SQLite に保存する

`receive` は届いた分を返します。`receive_exact` は指定数、EOF、失敗のいずれかまで読みます。[このアプリ](https://github.com/Cerune-Lang/Cerune/blob/v0.10.0/examples/sqlite/app/checked_packet.ceru)は4バイトを受け取り、末尾の CR/LF を検査します。

```text
peer → 00 FF 0D 0A → validate → INSERT … VALUES (?1)
                                     ↓
peer ← 00 FF 0D 0A ← send     ← COMMIT
```

`?1` に4バイトを BLOB として渡します。コミット後に同じ値を返信します。次の検査は経路ごとに通信相手と初期状態の等しい DB を用意します。

```sh
cd examples/sqlite
cerune project test --manifest Cerune.locked.toml --tests Cerune.test.toml --allow-read . --case store-packet --json
```

`tests.store-packet.passed` が `true` なら、HIR・MIR・SSA・VM で返信と保存後の2行が期待値に一致しました。照合するのは行の内容です。SQLite は v0.10.0 の配布版に同梱されています。

[TCP](https://github.com/Cerune-Lang/Cerune/blob/v0.10.0/docs/design/tcp-client.ja.md) · [SQLite](https://github.com/Cerune-Lang/Cerune/blob/v0.10.0/docs/design/sqlite.ja.md) · [接続設定一覧](/reference/modules/)

## 応答を待つ間も入力を受け取る

[Repolarium](https://github.com/Cerune-Lang/Repolarium) は Git に問い合わせたときに受付番号を保存します。別の行を選んでも、タイマーで結果を確認し、元の行に表示できます。中断して読み直した場合は、前の照会への返事を破棄します。

| 操作 | 子プロセス | 接続済みの TCP |
| --- | --- | --- |
| import | `std:process::task` | `std:net::tcp::task` |
| 開始 | `start(request)` | `send`、`receive`、`receive_exact` |
| 結果取得と取消 | `poll(id)`、`cancel(id)` | `poll(id)`、`cancel(id)` |

[async_echo.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.10.0/examples/network/async_echo.ceru) の試験は実行ごとに手元で通信相手を起動します。本体のソースを取得したディレクトリで同期版と非同期版を4通りに実行し、計8件を照合できます。

```sh
cerune project test --manifest examples/network/Cerune.toml --tests examples/network/Cerune.test.toml --allow-read examples/network
```

[取消の順番と途中までの結果を調べる](https://github.com/Cerune-Lang/Cerune/blob/v0.10.0/docs/design/async-io.ja.md)
