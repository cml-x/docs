---
title: Install the Remote Side of a Private Link with rmia
sidebar_position: 4
---

Install the remote side of a [private link](/infra/private-links) on a Linux machine of your
network, from the file the console gives, over SSH. `rmia` sets up WireGuard or IPsec (strongSwan)
and prints the values to enter back in the link.

## Use cases

- Let the integrations of an environment call an application of your data center.
- Open a service of an environment to machines of your network, without exposing it on the
  internet.

## Prerequisites

- A link created and applied in the environment. Its page shows **Waiting for the remote side**.
- The file of the link, downloaded from its page (**Download the file**):
  `<environment>-<link>-wireguard.conf` or `<environment>-<link>-ipsec.conf`.
- A Linux machine of your network, reachable over SSH by key, as `root` or with `sudo` without
  password, with `apt`, `dnf` or `yum`.
- For IPsec, the shared key agreed with the environment, in a local file.
- The port of the tunnel open towards that machine, which is the UDP port of the file for
  WireGuard, UDP 500 and 4500 for IPsec.

## Procedure

1. Install the remote side.

   ```sh
   rmia remote private-link create --host 192.0.2.20 --user admin --ssh-key ~/.ssh/gateway \
     --file prod-partner-dc-wireguard.conf
   ```

   For IPsec, add `--psk-file ~/partner.psk`.

2. Enter the values `rmia` prints, the public address of the machine and, for WireGuard, its
   public key, in the **Remote side** of the link. Then click **Apply**.

3. Run the command of step 1 again. It reports whether the tunnel is up.

## What rmia does on the machine

| | WireGuard | IPsec |
|---|---|---|
| Package | `wireguard-tools` | strongSwan (`swanctl`) |
| Configuration | `/etc/wireguard/<link>.conf` | `/etc/swanctl/conf.d/<link>.conf` |
| Secret | Private key made on the machine once, kept on later runs, never sent | Shared key passed through standard input, never on a command line |
| Firewall (`ufw`) | The UDP port of the file | UDP 500 and 4500 |
| Service | `wg-quick@<link>`, enabled at boot, restarted only when the file changed | Connection loaded in strongSwan |

`--name` gives the interface or the connection another name than the one of the link.

## Behavior and limits

- If the file still holds a value to fill in, such as the identity of your side, `rmia` stops and
  sends you back to the console.
- The machine is the end of the tunnel. Reaching other machines of your network through it (IP
  forwarding, routes) is left to your network team.

## Related pages

- [Private Link Reference](/infra/private-links)
- [rmia CLI Command Reference](/infra/rmia-cli)
