---
title: I/O and external connections
description: Program arguments, standard input, file and subprocess settings, TCP transfers, SQLite transactions, and asynchronous tasks.
---

A program can receive arguments at launch, read and write through standard streams, and exchange data with files and network peers. Launch settings register the names and connections available to the program for external services and subprocesses.

## Arguments and standard input

With `cerune run`, place the program arguments after `--`. In `std:env`, `arg_count()` returns their count. `arg(index)` uses a zero-based index and returns the argument text in `Argument::Value`. An index equal to the argument count gives `Argument::Missing`.

```sh
cerune run examples/arguments/list.ceru -- one two
```

The [`std:env` example](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/arguments/list.ceru) receives `one` and `two` after `--`. `arg_count()` returns 2. Each argument contains three bytes.

In `std:io`, `read_line(max_bytes)` returns a `Line` and counts the line ending (LF or CRLF) toward the byte limit. A blank line with a newline is still a line. If the reader reaches the end of input before reading any bytes, it returns `End`.

The [line reader](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/stdin/lines.ceru) calls `flush();` to send its prompt before `io::read_line(64)`. The limit here is 64 bytes. On Windows, use a file or pipe.

| Input in order | Result |
| --- | --- |
| Blank line (LF) | `Line` · 1 byte |
| Final `Hi` without a newline | `Line` · 2 bytes |
| Next read | `End` |

## Files and subprocesses

File paths in `std:fs` are relative to the directory specified by `--file-root`. `write_new` creates a file and stops execution if the name already exists. For child processes, `--process-config` registers the programs that `std:process` can run by name.

Use a fresh directory for `work`.

```sh
mkdir work
cerune run examples/files/roundtrip.ceru --file-root work
cerune run examples/process_execution/unconfigured.ceru
```

The first example creates `work/sample.txt` with `std:fs`. Reading it back prints `true` and `16`. The 16 bytes include Japanese text, NUL, CR/LF and a combining character. For binary data, `std:fs::bytes` supplies `read_bytes` and `write_bytes_new`.

The second example uses `std:process::run` without a registration. The caller receives `Unconfigured` and prints `continued`.

## Receiving data over TCP and committing SQLite transactions

TCP delivers an ordered stream of bytes. Data from a single send can arrive in several reads. `receive` returns the available bytes up to a specified limit. `receive_exact` keeps reading until it reaches the requested count, encounters the end of the stream, or fails.

A SQLite transaction lets a program commit a group of changes together. [This application](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/sqlite/app/checked_packet.ceru) reads four bytes and checks the final CR/LF before storing the data.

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

When `tests.store-packet.passed` is `true`, HIR, MIR, SSA and the VM matched the expected reply and two final rows. The comparison uses row contents. Cerune v0.13.0 compiler downloads include SQLite.

[TCP](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/tcp-client.en.md) · [SQLite](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/sqlite.en.md) · [Launch settings](/en/reference/modules/)

## Tickets and results for asynchronous tasks

An asynchronous task lets a program keep handling input while it waits for a subprocess or a TCP transfer. Starting a task returns a `Ticket` from `std:task` with an `id` and a `state`. An accepted request has a positive ID and the state `Pending`. A rejected request has ID zero and a state that explains why.

| Operation | Child process | Connected TCP socket |
| --- | --- | --- |
| Import | `std:process::task` | `std:net::tcp::task` |
| Start | `start(request)` | `send`, `receive`, `receive_exact` |
| Collect or cancel | `poll(id)`, `cancel(id)` | `poll(id)`, `cancel(id)` |

If `poll(id)` returns `Pending` or `Cancelling`, check again on a later event, such as a timer tick. Collect the completed result with `Ready` or partial progress with `Cancelled`. You can collect each result once. If the result becomes available before cancellation takes effect, the poll returns `Ready`.

[Repolarium](https://github.com/Cerune-Lang/Repolarium) saves a ticket for each Git status request. You can select another row while it runs. A timer checks the ticket and puts the result in the original row. If you stop the scan and restart it, a late reply from the old scan is discarded.

[Concurrency and parallelism](/en/paradigms/concurrency/) compares handling input during a receive operation with running several computations in parallel.

In [async_echo.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/network/async_echo.ceru), each executor talks to a fresh local peer. Run both clients from the source tree to compare eight results.

```sh
cerune project test --manifest examples/network/Cerune.toml --tests examples/network/Cerune.test.toml --allow-read examples/network
```

[Inspect cancellation and partial results](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/async-io.en.md)
