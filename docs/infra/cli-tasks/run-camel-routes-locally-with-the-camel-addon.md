---
title: Run Apache Camel Routes on the Workstation with the camel Addon
sidebar_position: 3
---

Enable the `camel` addon of the rmia CLI to write a Camel route, run it and follow it on your
workstation before it goes to an environment. The addon installs the Camel CLI (Camel JBang) at the
version the platform runs, 4.22, and its commands become commands of `rmia`.

## Use cases

- Try a route in a few seconds, with the version of Camel the Integration Engine runs.
- Change a route in a fetched project and see each change reloaded with `--dev`.
- Give an agent one tool, `rmia`, for the platform and for the routes it writes.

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
   camel   enabled   /home/dev/.local/share/camel-cli/camel   Camel CLI (Camel JBang): write, run and follow Apache Camel routes on this machine
   ```

2. Write a route.

   ```bash
   rmia init hello.yaml
   ```

   The file holds a route that logs a message every second. For Java or XML, name the file
   `orders.java` or `orders.xml`.

3. Run it.

   ```bash
   rmia run hello.yaml --dev
   ```

   With `--dev`, the route reloads each time the file is saved. A script or an agent adds
   `--max-seconds=30` to stop it after 30 seconds; otherwise, stop it with `Ctrl+C`.

4. Follow the routes that run, from another terminal.

   ```bash
   rmia ps
   rmia get
   rmia stop hello
   ```

   The first lists them, the second gives their state and how many messages each handled, and
   the third stops one by name.

Every command of Camel goes through the same way, such as `rmia export`, `rmia catalog` or
`rmia doc kafka`. Five names belong to `rmia` as well (`log`, `version`, `config`, `completion`
and `mcp`) and stay its own. For the Camel ones, put the name of the addon before them.

```bash
rmia camel version
rmia camel log hello
```

The exit status is the one of Camel, so a script or a CI job sees a route that fails.

## Disable the addon

```bash
rmia addon disable camel
```

The commands of Camel are refused again, with the command that enables the addon. The tool stays
installed, and the output gives the command that removes it.

The enabled addons are kept in `~/.rmia/addons/addons.json`, apart from the context of the
platform, so neither `rmia config init` nor a new install of the CLI changes them.

## Related pages

- [rmia CLI Command Reference](/infra/rmia-cli)
- [Create a Project from a Template and Fetch Its Files](/infra/cli-tasks/create-and-fetch-a-project)
- [Camel JBang, in the Apache Camel manual](https://camel.apache.org/manual/camel-jbang.html)
