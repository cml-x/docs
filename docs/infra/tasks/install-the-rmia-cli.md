---
title: Install the rmia CLI and Sign In
sidebar_position: 1
---

Install `rmia` on your workstation, point it at the region of your platform, sign in with your
console account and choose the business unit the next commands act in.

## Use cases

- Prepare a workstation before turning a new server (VPS, EC2 instance, VM) into a
  [runtime plane](/infra/runtime-planes) of your own.
- Switch the CLI to another region, or to another business unit of your organization.
- Sign in from a host without a browser, such as a jump server.

## Prerequisites

- Linux or macOS with `curl`, on amd64 or arm64. On Windows, the archive is installed by hand
  (see below).
- An account on the platform, with rights on the business unit you will work in.
- The region of your platform, when it is not `platform.rmia.io`. The address of the console
  gives it: `https://eu.platform.rmia.io` is the region `eu`.

## Procedure

1. Install the CLI. Without `--region`, it talks to `https://platform.rmia.io`.

   ```sh
   curl -sfL https://github.com/cml-x/rmia-cli/releases/latest/download/install.sh | sh
   curl -sfL https://github.com/cml-x/rmia-cli/releases/latest/download/install.sh | sh -s -- --region eu
   ```

   The script picks the build of the machine, checks it against the `checksums.txt` of the release
   and places `rmia` in `/usr/local/bin`, with `sudo` if needed. It then writes
   `~/.rmia/config.json` for the user who runs it, with the region, the client id of the CLI in that
   region and the addresses of the platform.

2. Sign in.

   ```sh
   rmia login
   ```

   The sign-in page of the platform opens in the browser, the same as for the console. Once you are
   signed in, the browser comes back to `rmia` on `127.0.0.1:53682` and the tab says you can close
   it. The terminal prints the user, the region and the organization. On Windows, the firewall may
   ask once to let `rmia` listen on that port.

3. Choose the business unit, by name or by id.

   ```sh
   rmia set-bu payments
   ```

   `rmia` checks that the business unit belongs to your organization before recording it.
   `create cluster`, `enable` and `disable` then act in it.

4. Check the context.

   ```sh
   rmia whoami
   ```

## Install on Windows

Download `rmia_windows_amd64.zip` (or `_arm64`) from the
[releases](https://github.com/cml-x/rmia-cli/releases/latest), place `rmia.exe` in a folder of the
`PATH`, then write the region:

```sh
rmia config init                 # platform.rmia.io
rmia config init --region eu     # eu.platform.rmia.io
```

## Options of the install script

| Option | Effect |
|---|---|
| `--region <name>` | Platform at `https://<name>.platform.rmia.io`, sign-in at `<name>.auth.rmia.io`, API at `<name>.api.rmia.io` |
| `--client-id <id>` | Client id of the CLI in that region, for a region `rmia` does not know yet |
| `--version <tag>` | Version to install, such as `v0.2.0`; the latest by default |
| `--dir <folder>` | Folder of the binary; `/usr/local/bin` by default |

Running the script again upgrades the binary. The organization and the business unit already
recorded are kept as long as the region stays the same.

## Sign in without a browser

```sh
rmia login --no-browser
```

`rmia` prints an address and a code. Open the address from any device, sign in, and confirm the
code. The session is the same as with the browser.

## Override the business unit for one command

`--business-unit <id>` acts in another business unit for one command, and `--org <id>` acts for
the whole organization (a cluster every business unit of it can use). The two cannot be combined,
and neither changes what `set-bu` recorded.

## Behavior and limits

- Your rights are those of the console. `rmia` grants none of its own, and the platform checks
  each request.
- Signing in to another organization clears the recorded business unit.
- The tokens are in `~/.rmia/credentials.json`, readable by you only, and renewed on their own.
  `rmia logout` deletes them.

## Related pages

- [rmia CLI Reference](/infra/rmia-cli)
- [Install k3s on a Server and Register It as a Runtime Plane](/infra/tasks/register-a-k3s-cluster)
- [Organization and Business Units](/access/organization-and-business-units)
