---
title: 入出力と外部接続
description: 起動引数と標準入力、ファイルと子プロセスの設定、TCP 通信、SQLite の保存と非同期タスク。
---

入出力には、起動時に渡す引数、実行中に読み書きする標準入出力、ファイルや通信相手とのデータのやり取りがあります。外部のプログラムや接続先を利用するときは、起動時に使用できる名前と接続設定を登録します。

## 起動引数と標準入力

`cerune run` では `--` の後にプログラムの引数を書きます。`std:env` の `arg_count()` は引数の個数を返します。`arg(index)` は先頭を 0 と数え、指定した位置の文字列を `Argument::Value` で返します。引数の個数と同じ位置を指定すると `Argument::Missing` になります。

```sh
cerune run examples/arguments/list.ceru -- one two
```

`--` 以降の `one` と `two` が [`std:env` の例](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/arguments/list.ceru)に渡ります。`arg_count()` は 2、各引数は3バイトです。

`std:io` の `read_line(max_bytes)` は、行末の LF や CRLF も上限に含めて 1 行を読み、`Line` を返します。改行を含む空行も 1 行です。1 バイトも読まずに入力の終わりに達したときは `End` を返します。

[行入力の例](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/stdin/lines.ceru)は `flush();` で案内を出してから `io::read_line(64)` を呼びます。ここでは上限を 64 バイトに設定しています。Windows ではファイルかパイプから入力してください。

| 入力の順番 | 結果 |
| --- | --- |
| 空行（LF） | `Line` · 1 byte |
| 改行のない最後の `Hi` | `Line` · 2 bytes |
| 次の読取り | `End` |

## ファイルと子プロセス

`std:fs` は `--file-root` で指定したディレクトリからの相対パスでファイルを開きます。`write_new` は新しいファイルを作成し、同じ名前がすでにあれば実行を停止します。子プロセスを起動する `std:process` には、`--process-config` で実行できるプログラムを名前付きで登録します。

`work` は新しいディレクトリ名にします。

```sh
mkdir work
cerune run examples/files/roundtrip.ceru --file-root work
cerune run examples/process_execution/unconfigured.ceru
```

1つ目の例は `std:fs` で `work/sample.txt` を新規作成し、読み直して `true` と `16` を表示します。日本語、NUL、CR/LF、結合文字を含む16バイトです。バイナリには `std:fs::bytes` の `read_bytes` と `write_bytes_new` が使えます。

2つ目は `std:process::run` の接続を指定せず実行します。登録がないため `Unconfigured` が返り、呼び出し側は `continued` と表示します。

## TCP の受信と SQLite のトランザクション

TCP はバイト列を順に届けます。送信側が一度に送ったデータが何回かに分かれて届くことがあります。`receive` は届いた分を指定した上限まで返します。`receive_exact` は指定したバイト数に達するか、入力が終わるか、読み取りに失敗するまで受信を続けます。

SQLite のトランザクションを使うと、複数の変更をまとめて確定できます。[このアプリ](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/sqlite/app/checked_packet.ceru)は 4 バイトを受け取り、末尾の CR/LF を検査してから保存します。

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

`tests.store-packet.passed` が `true` なら、HIR・MIR・SSA・VM で返信と保存後の2行が期待値に一致しました。照合するのは行の内容です。SQLite は v0.13.0 の配布版に同梱されています。

[TCP](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/tcp-client.ja.md) · [SQLite](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/sqlite.ja.md) · [接続設定一覧](/reference/modules/)

## 非同期タスクの受付番号と結果

非同期タスクを使うと、子プロセスの終了や TCP の送受信を待つ間も、入力を処理できます。開始時に返る `std:task` の `Ticket` には受付番号 `id` と状態 `state` が入ります。受け付けたときは正の番号と `Pending`、受け付けられなかったときは番号 0 と理由を返します。

| 操作 | 子プロセス | 接続済みの TCP |
| --- | --- | --- |
| import | `std:process::task` | `std:net::tcp::task` |
| 開始 | `start(request)` | `send`、`receive`、`receive_exact` |
| 結果取得と取消 | `poll(id)`、`cancel(id)` | `poll(id)`、`cancel(id)` |

`poll(id)` が `Pending` や取消処理中の `Cancelling` を返したら、次のタイマー通知などで再び確認します。`Ready` で完了した結果を、`Cancelled` で取り消すまでに進んだ分を一度だけ受け取れます。`cancel(id)` より先に結果が確定すると、`Ready` が返ります。

[Repolarium](https://github.com/Cerune-Lang/Repolarium) は Git に問い合わせたときに受付番号を保存します。別の行を選んでも、タイマーで結果を確認し、元の行に表示できます。中断して読み直した場合は、前の照会への返事を破棄します。

[並行処理と並列処理](/paradigms/concurrency/)では、受信待ちの間に入力を処理する場合と、複数の計算を同時に進める場合を比べます。

[async_echo.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/network/async_echo.ceru) の試験は実行ごとに手元で通信相手を起動します。本体のソースを取得したディレクトリで同期版と非同期版を4通りに実行し、計8件を照合できます。

```sh
cerune project test --manifest examples/network/Cerune.toml --tests examples/network/Cerune.test.toml --allow-read examples/network
```

[取消の順番と途中までの結果を調べる](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/async-io.ja.md)
