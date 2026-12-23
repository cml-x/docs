---
title: Run Apache Camel Routes on the Workstation with the camel Addon
sidebar_position: 3
---

Enable the `camel` addon of the rmia CLI to write a Camel route, then run it and follow it on your
workstation before it goes to an environment. The addon installs the Camel CLI (Camel JBang) at the
version the platform runs, 4.22. `rmia init` writes the route, and the `camel` command runs it.

## Use cases

- Try a route in a few seconds, with the version of Camel the Integration Engine runs.
- Change a route in a fetched project and see each change reloaded with `--dev`.
- Let an agent try the routes it writes before it creates the integration with `rmia`.

## Prerequisites

- The rmia CLI installed, as [Install the rmia CLI and Sign In](/infra/tasks/install-the-rmia-cli)
  explains. Signing in is not needed for the addon.
- Java 21 or later, found through `JAVA_HOME` first, then on the `PATH`.

  ```bash
  java -version
  ```

## Procedure

1. Enable the addon.

   ```bash
   rmia addon enable camel
   ```

   The CLI checks Java, downloads the official install script of Apache Camel and runs it. On
   Linux and macOS the tool goes in `~/.local/share/camel-cli`, on Windows in
   `%LOCALAPPDATA%\Apache Camel`. Run again, the script keeps the version already installed. To
   install another release of the line, add `--version 4.22.2`.

   ```bash
   rmia addon list
   ```

   ```text
   NAME    STATE     PROGRAM                                  WHAT IT IS
   camel   enabled   /home/dev/.local/share/camel-cli/camel   Camel CLI (Camel JBang): write and run Apache Camel routes on this machine
   ```

2. Write a route.

   ```bash
   rmia init hello.yaml
   ```

   The file holds a route that logs a message every second. For Java or XML, name the file
   `orders.java` or `orders.xml`.

3. Run it.

   ```bash
   camel run hello.yaml --dev
   ```

   If the terminal does not find `camel`, open a new one, or use the path `rmia addon list` gives.
   With `--dev`, the route reloads each time the file is saved. A script or an agent adds
   `--max-seconds=30` to stop it after 30 seconds; otherwise, stop it with `Ctrl+C`.

4. Follow the routes that run, from another terminal.

   ```bash
   camel ps
   camel get
   camel stop hello
   ```

   The first lists them, the second gives their state and how many messages each handled, and
   the third stops one by name.

`init` is the only command of Camel that `rmia` runs. `rmia log` and `rmia version`, for instance,
are commands of the platform; `camel log hello` and `camel version` are those of Camel.

## Disable the addon

```bash
rmia addon disable camel
```

`rmia init` is refused again, with the command that enables the addon. The tool stays installed and
keeps working on its own, and the output gives the command that removes it.

The enabled addons are kept in `~/.rmia/addons/addons.json`, apart from the context of the
platform, so neither `rmia config init` nor a new install of the CLI changes them.

## Related pages

- [rmia CLI Command Reference](/infra/rmia-cli)
- [Create a Project from a Template and Fetch Its Files](/infra/cli-tasks/create-and-fetch-a-project)
- [Camel JBang, in the Apache Camel manual](https://camel.apache.org/manual/camel-jbang.html)
