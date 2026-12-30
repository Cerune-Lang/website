---
title: Connections and tasks
description: Wait for a four-byte reply in Cerune v0.13.0 and handle task tickets, partial reads, cancellation and connection handoff.
---

A refresh button requests a four-byte reply from a server. Keep accepting input while you wait and update the display when all four bytes arrive. Both examples run in Cerune v0.13.0 with no connections configured.

## Check what happens without a configuration

Save this example as `offline.ceru` and run `cerune run offline.ceru`. The program uses `echo` as the name of the endpoint.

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

- `jobs::receive_exact` requests a receive operation. A zero `id` in the `Ticket` from `std:task` means the request was rejected. Here the `state` is `Unconfigured`, so check the connection settings.
- `lease::claim` asks for a ticket to close an open connection. With no registration for `echo`, the `lease::Ticket` has `status` set to `Unregistered` and `id` set to 0.

## Start a read and collect the result

In the [example with a peer](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/network/async_echo.ceru), the operator registers `echo` in the [`--tcp-config` file](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/tcp-client.en.md) with an IP address, port, timeout and separate byte limits for sending and receiving.

1. Call `connect("echo")` from `std:net::tcp` and check for `Ok` in `status`.
2. Call `receive_exact("echo", 4u64)` from `std:net::tcp::task` to request four bytes. Use `receive` to read the first available bytes or `send` to write data.
3. On acceptance, `state` is `Pending` and `id` is positive. Save the ID alongside the row you want to update. Call `jobs::poll(id)` once per timer event.

`poll` returns a `task::Poll<tcp::Outcome>`. A `Ready` result can include a short read. If the peer finishes sending after two bytes, `status` can be `Ok` with `transferred` equal to 2 and `eof` set to `true`.

## Try a short read and a cancellation

`reply.ceru` builds sample values of the type returned by `poll`. Run `cerune run reply.ceru` to see how the display handles a two-byte reply, a full reply and a cancellation.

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

After `cancel(id)`, keep polling. If cancellation wins, the state is `Cancelling` during cleanup and `Cancelled` when it finishes. If completion wins, `Ready` remains available. Check `transferred` before retrying to see how many bytes have already been sent or received.

Each `Ready` or `Cancelled` result can be collected once. Polling that ID again returns `Unknown`. To [wait in a command-line program](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/async-io.en.md), use `wait(id)` for the state, then `poll(id)` for the result. Until collection, a new TCP task returns `Busy` and attempts to hand off or close the active connection return `PermissionDenied`.

## Hand off responsibility for closing the connection

If you handle cleanup yourself, call `tcp::disconnect("echo")` after collecting the result. To give another function responsibility for closing the connection, use [`std:net::tcp::lease`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/tests/tcp_client/lease.rs).

1. Call `lease::claim("echo")` and check the ticket for `Ok` in `status`.
2. When `lease::transfer("echo", ticket)` succeeds, pass on the new ticket. Closing with the old ticket returns `PermissionDenied`.
3. The receiving function uses the new ticket in `lease::close("echo", ticket)`. Keep using the name `echo` for transfers.

## Read results from a child process or HTTPS

### Wait for a child process

On Windows and Linux, register a name, absolute paths for the executable and working directory, I/O limits and a timeout in [`--process-config`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/subprocess-cli.en.md). Set `request.target` to that name and call [`start(request)` from `std:process::task`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/process_execution/async_registered.ceru). Check `report.failure` and `report.exit` in the result collected by `poll(id)`. Without `--process-config`, both a regular child task and a session return ticket ID 0 with state `Unconfigured`.

### Read a startup message first

With [`std:process::session`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/tests/process_cli/session.ceru), call `start(request, line_limit, startup_ms)` to set the byte limit and timeout for the first line. `wait_line(id)` blocks until the first LF or a failure. On `Ready` it returns that line once, including the LF. For example, after writing the ten bytes `probe-id\r\n` the child may still be waiting for input. Use `close_stdin(id)` to request EOF, then collect the final result, including the first line, with the same ID using `poll` from `std:process::task`.

### Fetch a response body over HTTPS

[Build with `--features tls`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/secure-clients.en.md). In the `https` section of the `--tcp-config` file, register `checks` with the endpoint, server name for certificate checks, path and limits. The [`get("checks", 4096u64)` call from `std:net::https`](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/network/https.ceru) is synchronous and limits the body to 4,096 bytes. A complete HTTP 404 response can have transport status `Ok`, so check `code` and `complete` too.

[I/O and external connections](/en/reference/io/) · [Standard modules](/en/reference/modules/)
