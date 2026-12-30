---
title: 接続とタスクの例
description: Cerune v0.13.0 で 4 バイトの返事を待つ例から、受付番号、途中までの受信、取り消し、接続の引き渡しを学びます。
---

画面の「更新」を押すと、サーバーから 4 バイトの返事が届きます。待っている間も入力を受け付け、4 バイトそろったときに表示を更新しましょう。Cerune v0.13.0 で、接続設定を付けずに試せる例を 2 つ用意しました。

## 設定がないときの戻り値を確かめる

次の例を `offline.ceru` に保存し、`cerune run offline.ceru` で実行します。`echo` はプログラムが使う接続先の名前です。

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

- `jobs::receive_exact` は受信を申し込みます。`std:task` の `Ticket` に入る `id` が 0 の場合は、申し込みが通らなかった理由を `state` で確認します。ここでは `state` が `Unconfigured` なので、接続設定を確認します。
- `lease::claim` は、開いている接続を閉じるための番号を求めます。`echo` を登録していないので、`lease::Ticket` の `status` は `Unregistered`、`id` は 0 です。

## 受信を始めて結果を受け取る

[通信相手がいる例](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/network/async_echo.ceru)では、実行者が [`--tcp-config` の設定ファイル](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/tcp-client.ja.md)に `echo` の IP アドレスとポート、制限時間、送信と受信それぞれの上限バイト数を登録します。

1. `std:net::tcp` の `connect("echo")` で接続し、`status` が `Ok` か確認します。
2. `std:net::tcp::task` の `receive_exact("echo", 4u64)` で 4 バイトの受信を申し込みます。届いた分から読みたいときは `receive`、送るときは `send` を使います。
3. 受け付けると `state` は `Pending`、`id` は正の数になります。更新する行と一緒に番号を保存し、タイマーが動くたびに `jobs::poll(id)` を 1 回呼びます。

`poll` の戻り値は `task::Poll<tcp::Outcome>` です。`Ready` は結果を受け取れた合図です。相手が 2 バイトで送信を終えると、`status` が `Ok` でも `transferred` は 2、`eof` は `true` になります。

## 途中まで届いた場合と取り消しを試す

`reply.ceru` は、`poll` が返す値をテスト用に作ります。`cerune run reply.ceru` で、2 バイトで終わる場合、4 バイト届く場合、取り消す場合の表示を確認できます。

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

`cancel(id)` を呼んだ後も結果を受け取ります。取り消しが先なら、終了処理中は `Cancelling`、終了後は `Cancelled` です。完了が先なら `Ready` が残ります。再送を決める前に、途中まで送受信した量を `transferred` で確認します。

`Ready` と `Cancelled` の結果を受け取れるのは 1 回です。同じ番号で再度 `poll` を呼ぶと `Unknown` になります。[コマンド行から終了を待つ場合](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/async-io.ja.md)は `wait(id)` で状態を調べてから `poll(id)` で結果を受け取ります。受け取るまで次の TCP タスクは `Busy`、使用中の接続の引き渡しや切断は `PermissionDenied` になります。

## 接続を閉じる役目を引き渡す

自分で接続を閉じる場合は、結果を受け取ってから `tcp::disconnect("echo")` を呼びます。別の関数に後始末を任せる場合は [`std:net::tcp::lease`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/tests/tcp_client/lease.rs) を使えます。

1. `lease::claim("echo")` を呼び、返ってきた `ticket.status` が `Ok` か確かめます。
2. `lease::transfer("echo", ticket)` が成功したら、新しい `Ticket` を渡します。古い番号で閉じようとすると `PermissionDenied` が返ります。
3. 引き継いだ関数は `lease::close("echo", ticket)` に新しい `Ticket` を渡します。送受信には引き続き `echo` を使います。

## 子プロセスや HTTPS から結果を読む場合

### 子プロセスの結果を待つ

Windows と Linux では、[`--process-config` の設定ファイル](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/subprocess-cli.ja.md)に登録名、実行ファイルと作業ディレクトリの絶対パス、入出力や時間の上限を記入します。`request.target` に登録名を指定し、[`std:process::task` の `start(request)`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/process_execution/async_registered.ceru) で起動を依頼します。`poll(id)` で結果を受け取ったら、`report.failure` と `report.exit` を確認します。`--process-config` を省くと、通常のタスクも次のセッションも受付番号は 0、状態は `Unconfigured` です。

### 子が起動した合図を先に読む

[`std:process::session`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/tests/process_cli/session.ceru) の `start(request, line_limit, startup_ms)` で先頭行の上限バイト数と待ち時間を指定します。`wait_line(id)` を呼ぶと、先頭行か失敗の通知が届くまで処理が止まります。`Ready` なら LF を含む先頭行のバイト列を 1 回受け取れます。たとえば `probe-id\r\n` の 10 バイトを受け取った時点で、子がまだ入力を待っていることがあります。`close_stdin(id)` で入力の終了を依頼し、同じ番号で `std:process::task` の `poll` から先頭行を含む最終結果を受け取ります。

### HTTPS で本文を取得する

[`--features tls` でビルド](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/secure-clients.ja.md)し、`--tcp-config` の `https` に `checks` という名前で接続先、証明書の照合に使うサーバー名、パスと上限を登録します。[`std:net::https` の `get("checks", 4096u64)`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/network/https.ceru) は本文を最大 4,096 バイト受け取る同期呼び出しです。HTTP 404 でも通信は `Ok` になり得るので、`code` と `complete` も確認します。

[入出力と外部接続](/reference/io/) · [標準モジュールの一覧](/reference/modules/)
