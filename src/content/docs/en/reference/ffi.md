---
title: Calling C functions
description: Use extern "C" and std:ffi and inspect byte counts and release calls.
---

Cerune v0.13.0 supports C calls on HIR, MIR, SSA and the VM. The operator supplies the absolute library path, symbol and types in `--ffi-config`. Compiled routes report the location of unsupported declarations or calls.

:::caution
C functions run with your privileges. Verify the library source and check the real signature in its header. A wrong registration can corrupt memory.
:::

## Declare a function

```cerune
extern "C" fn hypot(x: f64, y: f64) -> f64;
print(hypot(3.0f64, 4.0f64));
```

The compiler checks the arguments. At runtime Cerune compares the declaration against the registration. Review the [sample configurations](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ffi/README.en.md) and run the command for your OS. Both print `5`.

```sh
# Windows x64
cerune run examples/ffi/hypot.ceru --ffi-config examples/ffi/math.windows.example.json
# Linux x64
cerune run examples/ffi/hypot.ceru --ffi-config examples/ffi/math.linux.example.json
```

## Check an app’s permissions

The [triangle app](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ffi/Cerune.permissions.toml) lists `hypot` in `ffi-targets`. Review the plan before running it.

```sh
cerune project plan triangle --manifest examples/ffi/Cerune.toml
```

Check that `ffi-target` lists only `hypot`. For each [project run](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ffi/README.en.md), pass the reviewed digest with `--permissions-sha256` and the library registration with `--ffi-config`.

## Choose a registered name at runtime

[dynamic.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ffi/dynamic.ceru) uses `call` from `std:ffi`. Without a configuration the caller receives status `Unconfigured{}` and value `Void{}` and can decide how to proceed.

```sh
cerune run examples/ffi/dynamic.ceru
```

## Receive bytes

[bytes.ceru](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/examples/ffi/bytes.ceru) inspects the processed count from `call_bytes`. If the call fails halfway through four bytes, two valid bytes remain observable.

| Output owner | After the call |
| --- | --- |
| Cerune | Validate the length and read the valid bytes in the supplied buffer |
| C | Pass a non-null pointer to the registered release function once |

The `ffi-bytes` event in `--trace` records the call site, owner, processed and output counts, and release status. Measure actual deallocation on the C side.

[Signatures and registration](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/c-ffi.en.md) · [Byte buffers and release](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/design/c-ffi-bytes.en.md)
