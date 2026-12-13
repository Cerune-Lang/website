---
title: I/O and external connections
description: Examples for arguments, standard input, files, subprocesses, TCP and SQLite.
---

## Arguments and standard input

```sh
cerune run examples/arguments/list.ceru -- one two
```

The [`std:env` example](https://github.com/Cerune-Lang/Cerune/blob/v0.10.0/examples/arguments/list.ceru) receives `one` and `two` after `--`. `arg_count()` returns 2. Each argument contains three bytes.

The [line reader](https://github.com/Cerune-Lang/Cerune/blob/v0.10.0/examples/stdin/lines.ceru) calls `flush();` to send its prompt before `io::read_line(64)`. The 64-byte limit includes LF or CRLF. On Windows use a file or pipe.

| Input in order | Result |
| --- | --- |
| Blank line (LF) | `Line` · 1 byte |
| Final `Hi` without a newline | `Line` · 2 bytes |
| Next read | `End` |

## Files and subprocesses

Use a fresh directory for `work`.

```sh
mkdir work
cerune run examples/files/roundtrip.ceru --file-root work
cerune run examples/process_execution/unconfigured.ceru
```

The first example creates `work/sample.txt` with `std:fs`. Reading it back prints `true` and `16`. The 16 bytes include Japanese text, NUL, CR/LF and a combining character. Creating the same file again stops execution. For binary data, `std:fs::bytes` supplies `read_bytes` and `write_bytes_new`.

The second example uses `std:process::run` without a registration. The caller receives `Unconfigured` and prints `continued`. Register permitted programs at launch with `--process-config`.

## Receive over TCP and store in SQLite

`receive` returns available bytes. `receive_exact` reads until the requested count, EOF or failure. [This app](https://github.com/Cerune-Lang/Cerune/blob/v0.10.0/examples/sqlite/app/checked_packet.ceru) expects four bytes ending in CR/LF.

```text
peer → 00 FF 0D 0A → validate → INSERT … VALUES (?1)
                                     ↓
peer ← 00 FF 0D 0A ← send     ← COMMIT
```

The application binds the four bytes as a BLOB to `?1`. It sends the reply after committing. The test gives each route its own peer and a fresh database with the same initial rows.

```sh
cd examples/sqlite
cerune project test --manifest Cerune.locked.toml --tests Cerune.test.toml --allow-read . --case store-packet --json
```

When `tests.store-packet.passed` is `true`, HIR, MIR, SSA and the VM matched the expected reply and two final rows. The comparison uses row contents. Cerune v0.10.0 compiler downloads include SQLite.

[TCP](https://github.com/Cerune-Lang/Cerune/blob/v0.10.0/docs/design/tcp-client.en.md) · [SQLite](https://github.com/Cerune-Lang/Cerune/blob/v0.10.0/docs/design/sqlite.en.md) · [Launch settings](/en/reference/modules/)

## Keep handling input during a request

[Repolarium](https://github.com/Cerune-Lang/Repolarium) saves a ticket for each Git status request. You can select another row while it runs. A timer checks the ticket and puts the result in the original row. If you stop the scan and restart it, a late reply from the old scan is discarded.

| Operation | Child process | Connected TCP socket |
| --- | --- | --- |
| Import | `std:process::task` | `std:net::tcp::task` |
| Start | `start(request)` | `send`, `receive`, `receive_exact` |
| Collect or cancel | `poll(id)`, `cancel(id)` | `poll(id)`, `cancel(id)` |

In [async_echo.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.10.0/examples/network/async_echo.ceru), each executor talks to a fresh local peer. Run both clients from the source tree to compare eight results.

```sh
cerune project test --manifest examples/network/Cerune.toml --tests examples/network/Cerune.test.toml --allow-read examples/network
```

[Inspect cancellation and partial results](https://github.com/Cerune-Lang/Cerune/blob/v0.10.0/docs/design/async-io.en.md)
