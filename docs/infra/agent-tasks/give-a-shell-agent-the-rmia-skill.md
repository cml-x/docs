---
title: Give an Agent with a Shell the rmia Skill
description: Copy the rmia skill where an AI agent with a shell reads its skills, so that it operates RMIA Platform through the rmia CLI.
sidebar_position: 3
---

An agent that can run commands uses the rmia CLI as a person does, from its help. The skill
`rmia`, kept with the sources of the CLI, tells it how to go about it on RMIA Platform. Copy it
where the application of the agent reads its skills.

## Use cases

- Let a coding agent read and change environments while it works on an integration.
- Have an agent check the session and the context before its first command, and ask you before a
  deletion.

## Prerequisites

- The rmia CLI installed and signed in on the machine of the agent, as
  [Install the rmia CLI and Sign In](/infra/tasks/install-the-rmia-cli) explains.
- An application of an agent that reads skills from a folder, such as `~/.claude/skills/`.

## Procedure

1. Get the folder `skills/rmia` from the repository
   [cml-x/rmia-cli](https://github.com/cml-x/rmia-cli/tree/main/skills/rmia). It holds one file,
   `SKILL.md`.

2. Copy the folder into the skills of the application: `~/.claude/skills/rmia` for every project
   of the user, or `.claude/skills/rmia` at the top of one repository.

3. Ask the agent about an environment. It runs `rmia whoami` first, then the commands it needs.

## What the skill tells the agent

- Run `rmia whoami` before the first command, and ask the person to run `rmia login` when the
  session is missing. The agent never reads the file of the tokens.
- Give `--business-unit` and `--env` on each command when the context of the machine is not the
  one the person named. `set-bu` and `set-env` change the default of the machine, so the agent runs
  them only when asked.
- Learn a command from its help before using it, and read its `Needs`, `Writes`, `Again` and
  `Next` lines.
- Read with `-o json`, start from the widest view, and go down only where a signal is not green.
- Write, then apply, and follow the deployment.
- Ask the person before what deletes or takes something down, and before the commands that reach
  a server over SSH.

## Related pages

- [Run the Local MCP Server of the rmia CLI in an AI Client](/infra/agent-tasks/serve-rmia-commands-to-a-local-agent)
- [rmia CLI Command Reference](/infra/rmia-cli)
