---
title: Create a Project from a Template and Fetch Its Files
sidebar_position: 2
---

Create a project of your business unit from a template, as the console does, and get its files in
a folder of your workstation in the same command. A project that already exists is fetched alone.

## Use cases

- Start an integration from a template of RMIA, of Apache Camel or of your business unit, and
  change it with the editor of your choice.
- Get the files of a project someone else created.
- Create a project for an agent, which then works on the files.

## Prerequisites

- The rmia CLI installed and signed in, as [Install the rmia CLI and Sign In](/infra/tasks/install-the-rmia-cli) explains.
- The business unit chosen with `rmia set-bu`, or `--business-unit <id>` on each command.
- A Git source for the business unit. Without one, `rmia project` sets up the Managed Git
  Provider, as the Projects page of the console does. To use a GitLab, GitHub or Gitea of yours,
  choose it first:

  ```bash
  export RMIA_GIT_TOKEN=<access token>
  rmia project git-source set --provider gitlab --group acme/integrations
  ```

## Procedure

1. Find the template.

   ```bash
   rmia project templates --query kafka
   ```

   The **TEMPLATE** column gives what to pass to `--template`, such as `camelx.io/kafka-to-http`.
   `camelx.io/blank` starts from an empty integration with Camel routes. `--source` keeps the
   templates of one source, `custom` for those of the business unit, `rmia` or `apache`.

2. Create the project and fetch its files.

   ```bash
   rmia project create orders --template camelx.io/kafka-to-http
   ```

   ```text
   Project orders created from camelx.io/kafka-to-http
   12 files of orders written in orders
   ```

   The project is private. Its name is lowercased; it starts with a letter or a digit, then
   letters, digits, dashes, dots and underscores, 100 characters at most. The files go in
   `./orders`, or in the folder of `--dir`. Without `--template`, the project is empty, with a
   first commit.

   To create the project without fetching its files, add `--no-fetch`.

3. Fetch an existing project.

   ```bash
   rmia project fetch orders
   rmia project fetch orders --ref release-1.2 --dir ./orders-1.2
   ```

   The files come from the default branch, or from the branch, tag or commit of `--ref`.

`rmia` never writes over files. The folder must be absent or empty, and `project create` checks it
before creating anything. The files are those of the repository, without its Git history.

## Related pages

- [rmia CLI Command Reference](/infra/rmia-cli)
- [Inspect the Application Behind a Part of an Environment](/infra/cli-tasks/inspect-the-application-of-an-environment-part)
