---
title: 外部接続と非同期タスク
description: TCP や子プロセスの処理を非同期に進める仕組み、結果の受け取りと取り消し、接続を閉じる担当の引き渡しを説明します。
---

**非同期タスク**は、処理を依頼した後、完了を待つ間にほかの操作を進められる仕組みです。Cerune v0.13.0 では、TCP の送受信や子プロセスの実行をタスクとして開始できます。例えば、サーバーから返事を待つ間も、画面の操作を受け付けられます。

## 接続名と受付番号

実行者が[設定ファイルに接続先や実行ファイルを登録](/reference/io/)し、プログラムは登録名を使って処理を依頼します。TCP では、接続を開く操作と閉じる操作は同期呼び出しです。接続後の送受信には非同期タスクを使えます。

| 名前や番号 | 用途 |
| --- | --- |
| 接続名 | `connect` や送受信の対象を指定する |
| `std:task` の `Ticket.id` | 開始したタスクの結果を受け取るか、取り消しを依頼する |
| `std:net::tcp::lease` の `Ticket.id` | 接続を閉じる担当を指定し、ほかの関数に引き渡す |

タスクが受け付けられると、`Ticket.state` は `Pending`、`id` は正の数になります。`id` が 0 なら、受付時に起きた問題を `state` で調べます。

## タスクの完了と取り消し

`poll(id)` はその時点の状態を `task::Poll<T>` で返します。TCP なら `T` は `tcp::Outcome`、子プロセスなら `process::Outcome` です。画面の更新時に 1 回ずつ `poll` を呼べば、次の操作にすぐ移れます。[終了を待つプログラム](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/async-io.ja.md)では `wait(id)` で状態を調べてから `poll(id)` で結果を受け取ります。

| `poll` の戻り値 | 意味と次の操作 |
| --- | --- |
| `Pending`、`Cancelling` | 処理中または取り消し中。後でもう一度調べる |
| `Ready`、`Cancelled` | 完了または取り消しが確定した。結果を受け取り、処理済みの量や失敗の有無を調べる |
| `Unknown`、`Unavailable` | 番号が無効、または結果の取得に失敗した。番号と処理の状態を確認する |

`cancel(id)` の後も結果を受け取ります。取り消しが先に確定すると `Cancelled`、完了が先なら `Ready` になります。どちらも受け取れるのは 1 回で、同じ番号を再度調べると `Unknown` です。

プログラムは TCP と子プロセスのタスクを各 1 件保持できます。結果を受け取るまで、同じ種類の次の依頼は `Busy`、使用中の接続の引き渡しや切断は `PermissionDenied` になります。

## TCP の使用例

次の二つのプログラムは接続設定を省いて実行できます。

### 接続設定と受付結果

次のコードを `offline.ceru` に保存し、`cerune run offline.ceru` で実行します。`echo` が接続名です。

```cerune title="offline.ceru"
import "std:net::tcp::task" as jobs;
import "std:net::tcp::lease" as lease;

reply: = jobs::receive_exact("echo", 4u64);
print((reply.id, reply.state));

owner: = lease::claim("echo");
print((owner.id, owner.status));
```

```text
(0, Unconfigured{})
(0, Unregistered{})
```

`jobs::receive_exact` は 4 バイトの受信を依頼します。接続設定を省いたので `state` は `Unconfigured` です。`lease::claim` は接続を閉じるための番号を求めます。`echo` が未登録なので `status` は `Unregistered` です。どちらも `id` は 0 です。

### 受信量と取り消しの判定

`reply.ceru` では `poll` が返す値をテスト用に作ります。`cerune run reply.ceru` で、2 バイトで送信が終わった場合、4 バイトがそろった場合、取り消した場合の表示を確認できます。

```cerune title="reply.ceru"
import "std:task" as task;
import "std:net::tcp" as tcp;

fn show(event: task::Poll<tcp::Outcome>) -> void {
    match event {
        task::Poll::<tcp::Outcome>::Pending {} => { print("waiting"); },
        task::Poll::<tcp::Outcome>::Cancelling {} => { print("stopping"); },
        task::Poll::<tcp::Outcome>::Ready { value: r } => {
            if (r.status != tcp::Status::Ok {}) { print(r.status); return; }
            if r.transferred == 4u64 { print(r.bytes); return; }
            print(("short", r.transferred, r.eof));
        },
        task::Poll::<tcp::Outcome>::Cancelled { value: r } => {
            print(("cancelled", r.transferred));
        },
        task::Poll::<tcp::Outcome>::Unknown {} => { print("unknown"); },
        task::Poll::<tcp::Outcome>::Unavailable {} => { print("unavailable"); },
    }
}

part: = tcp::Outcome {
    status: tcp::Status::Ok {}, requested: 4u64, transferred: 2u64,
    eof: true, bytes: array_copy([65u8, 66u8]),
};
full: = tcp::Outcome {
    status: tcp::Status::Ok {}, requested: 4u64, transferred: 4u64,
    eof: false, bytes: array_copy([65u8, 66u8, 67u8, 68u8]),
};
show(task::Poll::<tcp::Outcome>::Pending {});
show(task::Poll::<tcp::Outcome>::Ready { value: part });
show(task::Poll::<tcp::Outcome>::Ready { value: full });
show(task::Poll::<tcp::Outcome>::Cancelling {});
show(task::Poll::<tcp::Outcome>::Cancelled { value: part });
```

```text
waiting
("short", 2, true)
[65, 66, 67, 68]
stopping
("cancelled", 2)
```

相手が 2 バイトで送信を終えると、`Ready` で `status` が `Ok` でも、`transferred` は 2、`eof` は `true` です。取り消した場合も、再送を決める前に `transferred` で処理済みのバイト数を確認します。

### 接続先を登録した場合の送受信

[通信相手がいる例](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/network/async_echo.ceru)では、[`--tcp-config` の設定ファイル](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/tcp-client.ja.md)に `echo` の IP アドレスとポート、制限時間、送信と受信それぞれの上限バイト数を登録します。

1. `std:net::tcp` の `connect("echo")` で接続し、`status` が `Ok` か確認します。
2. `std:net::tcp::task` の `receive` で相手の最初の 1 バイトを受け取り、`send` で 4 バイトを送ります。
3. `receive_exact("echo", 4u64)` で 4 バイトの返事を求めます。各タスクで `wait` と `poll` を呼び、結果を受け取ってから次の操作に進みます。

### 接続を閉じる担当の引き渡し

自分で接続を閉じる場合は、結果を受け取ってから `tcp::disconnect("echo")` を呼びます。ほかの関数に任せる場合は `std:net::tcp::lease` を使います。

1. `lease::claim("echo")` が返した `ticket.status` が `Ok` か確かめます。
2. `lease::transfer("echo", ticket)` が成功したら、新しい `Ticket` を渡します。古い番号で閉じようとすると `PermissionDenied` が返ります。
3. 引き継いだ関数は `lease::close("echo", ticket)` に新しい `Ticket` を渡します。送受信には引き続き `echo` を使います。

## 子プロセスと HTTPS

### 子プロセスの実行結果

Windows と Linux では、[`--process-config` の設定ファイル](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/subprocess-cli.ja.md)に登録名、実行ファイルと作業ディレクトリの絶対パス、入出力や時間の上限を記入します。`request.target` に登録名を指定し、[`std:process::task` の `start(request)`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/process_execution/async_registered.ceru) で起動を依頼します。`poll(id)` で結果を受け取ったら、`report.failure` と `report.exit` を確認します。`--process-config` を省くと、通常のタスクも次のセッションも受付番号は 0、状態は `Unconfigured` です。

### 子プロセスの起動通知

[`std:process::session`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/tests/process_cli/session.ceru) の `start(request, line_limit, startup_ms)` で先頭行の上限バイト数と待ち時間を指定します。`wait_line(id)` を呼ぶと、先頭行か失敗の通知が届くまで処理が止まります。`Ready` なら LF を含む先頭行のバイト列を 1 回受け取れます。たとえば `probe-id\r\n` の 10 バイトを受け取った時点で、子がまだ入力を待っていることがあります。`close_stdin(id)` で入力の終了を依頼し、同じ番号で `std:process::task` の `poll` から先頭行を含む最終結果を受け取ります。

### HTTPS の同期呼び出し

[`--features tls` でビルド](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/secure-clients.ja.md)し、`--tcp-config` の `https` に `checks` という名前で接続先、証明書の照合に使うサーバー名、パスと上限を登録します。[`std:net::https` の `get("checks", 4096u64)`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/network/https.ceru) は本文を最大 4,096 バイト受け取る同期呼び出しです。HTTP 404 でも通信は `Ok` になり得るので、`code` と `complete` も確認します。
