---
title: External connections and asynchronous tasks
description: How to run TCP and child process tasks asynchronously, collect results, request cancellation and hand off responsibility for closing a connection.
---

An **asynchronous task** lets the caller do other work while an operation is in progress. Cerune v0.13.0 can run TCP reads, TCP writes and child processes as tasks. For example, a user interface can continue to accept input while waiting for a server to reply.

## Connection names and tickets

The operator [registers endpoints or executables in a configuration file](/en/reference/io/). The program uses the registered name to request an operation. Opening and closing a TCP connection are synchronous operations. Once connected, the program can send and receive data asynchronously.

| Name or ID | Purpose |
| --- | --- |
| Connection name | Select the endpoint for `connect`, reads and writes. |
| `Ticket.id` from `std:task` | Collect a task result or request cancellation. |
| `Ticket.id` from `std:net::tcp::lease` | Assign responsibility for closing the connection or pass it to another function. |

When Cerune accepts a task, `Ticket.state` is `Pending` and `id` is positive. An `id` of 0 means the request failed to start. Check `state` for the reason.

## Task completion and cancellation

The call `poll(id)` returns the current state as a `task::Poll<T>`. For TCP, `T` is `tcp::Outcome`. For a child process, it is `process::Outcome`. A user interface can poll once per refresh and immediately resume handling input. A [program that can wait](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/async-io.en.md) can call `wait(id)` for the state, then `poll(id)` for the result.

| Result of `poll` | Meaning and next step |
| --- | --- |
| `Pending`, `Cancelling` | The operation or its cancellation is in progress. Poll again later. |
| `Ready`, `Cancelled` | The task finished or cancellation took effect. Check how much work completed and whether it succeeded. |
| `Unknown`, `Unavailable` | The ID is invalid or the result could not be retrieved. Check the ID and the status of the operation. |

Keep polling after `cancel(id)`. If cancellation takes effect first, the result is `Cancelled`. If the operation finishes first, the result remains `Ready`. Each result can be collected once. Polling the same ID again returns `Unknown`.

A program can hold one TCP task and one child process task at a time. Until you collect a result, a new task of the same kind returns `Busy`. Attempts to hand off or close the active connection return `PermissionDenied`.

## TCP examples

Both programs below run without a connection configuration.

### Connection settings and request status

Save this code as `offline.ceru` and run `cerune run offline.ceru`. The program uses `echo` as the connection name.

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

The call to `jobs::receive_exact` requests four bytes. The missing configuration gives a `state` of `Unconfigured`. The call to `lease::claim` requests a ticket for closing the connection. The name `echo` has no registration, so `status` is `Unregistered`. Both IDs are 0.

### Partial reads and cancellation

The program `reply.ceru` builds sample values of the type returned by `poll`. Run `cerune run reply.ceru` to see how it handles a two-byte reply, a full four-byte reply and a cancellation.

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

When the peer finishes sending after two bytes, a `Ready` result can have `status` set to `Ok`, `transferred` equal to 2 and `eof` set to `true`. After a cancellation, check `transferred` for the number of bytes already sent or received before deciding whether to retry.

### Communication with a registered endpoint

In the [example with a peer](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/network/async_echo.ceru), the operator registers `echo` in the [`--tcp-config` file](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/tcp-client.en.md) with an IP address, port, timeout and separate byte limits for sending and receiving.

1. Call `connect("echo")` from `std:net::tcp` and check for `Ok` in `status`.
2. Use `receive` from `std:net::tcp::task` to collect a one-byte greeting, then `send` to write four bytes.
3. Request a four-byte reply with `receive_exact("echo", 4u64)`. For each task, call `wait` and `poll` to collect the result before proceeding.

### Responsibility for closing a connection

If you handle cleanup yourself, call `tcp::disconnect("echo")` after collecting the result. To pass responsibility to another function, use `std:net::tcp::lease`.

1. Call `lease::claim("echo")` and check for `Ok` in `ticket.status`.
2. When `lease::transfer("echo", ticket)` succeeds, pass on the new ticket. Closing with the old ticket returns `PermissionDenied`.
3. The receiving function uses the new ticket in `lease::close("echo", ticket)`. Keep using the name `echo` for reads and writes.

## Child processes and HTTPS

### Child process results

On Windows and Linux, register a name, absolute paths for the executable and working directory, I/O limits and a timeout in [`--process-config`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/subprocess-cli.en.md). Set `request.target` to that name and call [`start(request)` from `std:process::task`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/process_execution/async_registered.ceru). Check `report.failure` and `report.exit` in the result collected by `poll(id)`. Without `--process-config`, both a regular child task and a session return ticket ID 0 with state `Unconfigured`.

### Child process startup messages

With [`std:process::session`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/tests/process_cli/session.ceru), call `start(request, line_limit, startup_ms)` to set the byte limit and timeout for the first line. `wait_line(id)` blocks until the first LF or a failure. On `Ready` it returns that line once, including the LF. For example, after writing the ten bytes `probe-id\r\n` the child may still be waiting for input. Use `close_stdin(id)` to request EOF, then collect the final result, including the first line, with the same ID using `poll` from `std:process::task`.

### Synchronous HTTPS requests

[Build with `--features tls`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/secure-clients.en.md). In the `https` section of the `--tcp-config` file, register `checks` with the endpoint, server name for certificate checks, path and limits. The [`get("checks", 4096u64)` call from `std:net::https`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/network/https.ceru) is synchronous and limits the body to 4,096 bytes. A complete HTTP 404 response can have transport status `Ok`, so check `code` and `complete` too.
