# Maplith Bridge for Claude Code

Maplith Bridge shares one local folder of data files with your agent,
read-only. This plugin starts it for Claude Code as a local MCP server, so
your agent can read the exports you keep on your own computer. It is an
add-on to the [`maplith`](../maplith/) plugin, which gives your agent
Maplith's map and the skill that says how to use it; install that one first.

## Install

```text
/plugin marketplace add Maplith/agents
/plugin install maplith-bridge@maplith
```

Name the folder with the `MAPLITH_BRIDGE_DIR` environment variable before
you start Claude Code:

```sh
MAPLITH_BRIDGE_DIR=/path/to/exports claude
```

Without a folder the Bridge serves an empty one and says how to name one.

In OpenAI Codex, do not install this plugin: Codex does not pass your
environment to a plugin's servers. Name the folder once instead, with
`npx --yes maplith@1.3.0 setup codex --dir <folder>`.

## What it runs

When Claude Code starts, it starts the `maplith-bridge` server with this
command, which is all the plugin holds:

```sh
npx -y maplith@1.3.0 bridge stdio
```

- It needs Node.js 24 or newer.
- `npx` fetches the pinned `maplith` package from `registry.npmjs.org` the
  first time; that is the only host the plugin reaches.
- The server passes the folder in `MAPLITH_BRIDGE_DIR` to the Bridge as
  `EXPORT_DIR`. It reads no other variable of yours.
- The Bridge serves the folder to this one Claude Code session over stdin
  and stdout. It listens on `127.0.0.1` only, behind a token that lives only
  in its process, writes nothing to the folder and sends nothing anywhere.

The package is the one at the root of this repository: the source, the
tests and each release's build attestation are there.

## This plugin and Claude's plugin directory

This plugin runs a program on your computer, so it is offered from Maplith's
own marketplace in this repository. The `maplith` plugin holds no local
server and works in full without this one.

## More

- Maplith Bridge on a server of your own: https://maplith.com/docs/mcp-template
- Set-up guide: https://maplith.com/docs/own-agent
- Support: support@maplith.com
