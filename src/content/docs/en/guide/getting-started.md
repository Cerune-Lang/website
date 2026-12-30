---
title: Getting started
description: Install Cerune v0.13.0, add two numbers and run your first project.
---

## Download and install

[Cerune v0.13.0](https://github.com/Cerune-Lang/Cerune/releases/tag/v0.13.0) includes the compiler, GUI and gallery. Save the download for your OS and its SHA-256 file in an empty folder. Open a terminal there.

SHA-256 checks file integrity. Windows publisher signing and macOS Developer ID signing and notarization are pending. If you see a warning, check the download source and your device policy.

### Windows x64

[Installer (.exe)](https://github.com/Cerune-Lang/Cerune/releases/download/v0.13.0/Cerune-0.13.0-Setup-x64.exe) · [SHA-256](https://github.com/Cerune-Lang/Cerune/releases/download/v0.13.0/Cerune-0.13.0-Setup-x64.exe.sha256)

Check the file in PowerShell.

```powershell
$file = 'Cerune-0.13.0-Setup-x64.exe'
$expected = ((Get-Content -LiteralPath "$file.sha256" -Raw) -split '\s+')[0]
(Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash -eq $expected
```

When the result is `True`, open the installer. It installs Cerune for your account in `%LOCALAPPDATA%\Programs\Cerune` by default. Leave the user `PATH` option checked to use `cerune`, `cerune-gui` and `cerune-print` in new terminals.

### Linux and macOS

On Linux, run `getconf GNU_LIBC_VERSION` to check for glibc 2.34 or later. [v0.11.0](https://github.com/Cerune-Lang/Cerune/releases/tag/v0.11.0) is the last release for Intel Macs.

| OS and CPU | Kit (target name) | Checksum |
| --- | --- | --- |
| Linux x64 | [`x86_64-unknown-linux-gnu`](https://github.com/Cerune-Lang/Cerune/releases/download/v0.13.0/cerune-kit-0.13.0-x86_64-unknown-linux-gnu.tar.gz) | [SHA-256](https://github.com/Cerune-Lang/Cerune/releases/download/v0.13.0/cerune-kit-0.13.0-x86_64-unknown-linux-gnu.tar.gz.sha256) |
| Linux ARM64 | [`aarch64-unknown-linux-gnu`](https://github.com/Cerune-Lang/Cerune/releases/download/v0.13.0/cerune-kit-0.13.0-aarch64-unknown-linux-gnu.tar.gz) | [SHA-256](https://github.com/Cerune-Lang/Cerune/releases/download/v0.13.0/cerune-kit-0.13.0-aarch64-unknown-linux-gnu.tar.gz.sha256) |
| macOS (Apple Silicon) | [`aarch64-apple-darwin`](https://github.com/Cerune-Lang/Cerune/releases/download/v0.13.0/cerune-kit-0.13.0-aarch64-apple-darwin.tar.gz) | [SHA-256](https://github.com/Cerune-Lang/Cerune/releases/download/v0.13.0/cerune-kit-0.13.0-aarch64-apple-darwin.tar.gz.sha256) |

Set `target` on the first line to the target name in your row. This example uses Linux x64.

```sh
target=x86_64-unknown-linux-gnu
file="cerune-kit-0.13.0-$target.tar.gz"
if [ "$(uname -s)" = Darwin ]; then
  shasum -a 256 -c "$file.sha256"
else
  sha256sum -c "$file.sha256"
fi && tar -xzf "$file" &&
  ./cerune-kit/cerune install --user --path
```

Open a new Bash or Zsh terminal. To continue in your current terminal, run `export PATH="$HOME/.local/share/cerune/bin:$PATH"`.

Use `--path` when `SHELL` points to Bash or Zsh and your startup files live in your home directory. For linked files or a custom `ZDOTDIR`, use just `--user` and add `$HOME/.local/share/cerune/bin` to PATH yourself.

### Choose your own installation folder

[Windows x64 kit](https://github.com/Cerune-Lang/Cerune/releases/download/v0.13.0/cerune-kit-0.13.0-x86_64-pc-windows-msvc.tar.gz) · [SHA-256](https://github.com/Cerune-Lang/Cerune/releases/download/v0.13.0/cerune-kit-0.13.0-x86_64-pc-windows-msvc.tar.gz.sha256)

All four kits support `cerune install <new-directory>` using the executable in the extracted folder. Add that directory to your `PATH` manually. [Kit instructions](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/distribution/compiler/README.en.md)

## Check the version and files

```sh
cerune --version
cerune doctor
```

The first command prints `cerune 0.13.0`. The `doctor` command checks the files against `cerune-kit.json`. Look for the target name and the number of verified files on the `kit:` line.

## Run your first program

Create a working folder outside the installation folder. Save these four lines as `hello.ceru` and run the commands below in that folder.

```cerune
count: i64 = 40;
additional: i64 = 2;
total: i64 = count + additional;
print(total);
```

```sh
cerune check hello.ceru
cerune run hello.ceru
cerune run-mir hello.ceru
cerune run-mir hello.ceru --ssa
cerune run-vm hello.ceru
```

The `check` command checks syntax and types. The next four commands run HIR, MIR, SSA and the VM in turn. Each prints **42**. [Step through the VM instructions](/en/guide/bytecode/) to see when the sum reaches `total`.

## Create a project

Choose a directory where `my-counter` does not exist yet.

```sh
cerune project init my-counter
cd my-counter
cerune project run count --manifest Cerune.toml --allow-read . -- -2
cd ..
```

The `count` app registered in `Cerune.toml` adds one to the argument `-2` and prints `-1`. Open `my-counter` to [run its tests and configure your editor](/en/guide/projects/#running-an-app-and-checking-expected-results).

## Repository examples

For paths beginning with `examples/` on this site, use Git to fetch the matching source release. Run the examples from the `Cerune` directory.

```sh
git clone --branch v0.13.0 --depth 1 https://github.com/Cerune-Lang/Cerune.git
cd Cerune
cerune run examples/hello.ceru
```

## Optional development tools

| Task | Tools |
| --- | --- |
| Get diagnostics and formatting in an editor | An LSP client and [the included language server](/en/guide/projects/#checking-imports-with-the-language-server) |
| Run generated code | Use `cerune backends` to find [tools for each output](/en/cli/overview/#code-generation), such as Clang, QBE or WABT |
| Build the compiler from source | Rust and Cargo. See the [build instructions](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/distribution/compiler/README.en.md) |

## Update or remove a version

To upgrade from v0.12.0, keep your old folder and data and follow the installation steps above. Open a new terminal and run `where.exe cerune` on Windows or `type -a cerune` on Linux and macOS. Adjust `PATH` so the new version comes first.

| Installation method | Update | Remove |
| --- | --- | --- |
| Windows installer | Run the new installer | Select Cerune under Settings → Apps → Installed apps |
| Linux or macOS with `--user` | Extract the new kit and repeat `install --user --path` | Run `cerune uninstall --user` |
| Custom folder | Install in a new folder and update `PATH` | Move your own files out, then remove the old `PATH` entry and folder |

[Detailed installation guide](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/getting-started.en.md) · [Changes in v0.13.0](https://github.com/Cerune-Lang/Cerune/blob/v0.13.0/docs/distribution/v0.13.0-notes.en.md)
