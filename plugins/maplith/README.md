# Maplith for your coding agent

Maplith maps how your company's systems fit together: what each thing is,
where it lives, which records match across systems, the rules your documents
state, and the work that needs doing. This plugin gives your agent that map
over Maplith's MCP server, and a skill that tells the agent when and how to
use it. It starts nothing on your computer.

Maplith keeps the map, never your rows. Your agent reads the rows in your own
systems, with its own access, and asks Maplith before it changes anything.

No account? You create one in the browser window that opens when you sign in,
and come straight back. Your agent then builds your first map with you.
Invited? Sign in with the address the invite went to.

## One command

With Node.js 24 or newer:

```sh
npx --yes maplith@1.3.0 setup claude
npx --yes maplith@1.3.0 setup codex
```

It runs your agent's own commands, shown below, and writes no key anywhere.
Add `--print` to see them without running them.

## Claude Code

```text
/plugin marketplace add Maplith/agents
/plugin install maplith@maplith
```

Then run `/mcp`, choose **maplith** and **Authenticate**. Your browser opens
Maplith's sign-in and consent page; nothing is pasted. On the consent page you
choose what the connection may do, within your role in the workspace: read
only, report and propose, work that waits for a person's approval, or, for an
admin, acting directly within the workspace's action policy. An admin can
change it later under Integrations › Agents.

## OpenAI Codex

```sh
codex plugin marketplace add Maplith/agents
codex plugin add maplith@maplith
codex mcp login maplith
```

The last command opens Maplith's sign-in and consent page in your browser.

## What the plugin adds

- the Maplith MCP server, `https://app.maplith.com/api/mcp`, which your
  agent connects to over HTTPS after you sign in;
- the `maplith` skill: when to reach for the map, how to read what it
  returns, ask before acting, the map and not the rows, ask you when the map
  is unsure, and keep the map current as your agent works.

That is all of it: no local server, no hook and no script.

## Maplith Bridge is a separate plugin

Maplith Bridge shares one local folder of data files with your agent,
read-only. It runs on your computer, so it is not part of this plugin; this
plugin works in full without it. To add it in Claude Code, from the same
marketplace:

```text
/plugin install maplith-bridge@maplith
```

and name the folder with the `MAPLITH_BRIDGE_DIR` environment variable before
you start Claude Code. In Codex, name the folder once with
`npx --yes maplith@1.3.0 setup codex --dir <folder>`. More in
[`plugins/maplith-bridge`](https://github.com/Maplith/agents/tree/main/plugins/maplith-bridge).

## Wake-ups

Wake-ups, which start your agent when there is work, run outside your agent
in your own account: see the `wake-relay` folder of this repository and
https://maplith.com/docs/wake-your-agent.

## Claude (claude.ai and Claude Desktop) and ChatGPT

Add Maplith as a custom connector with the address
`https://app.maplith.com/api/mcp` and sign in. In Claude, then add the skill:
download
[`maplith-skill.zip`](https://github.com/Maplith/agents/releases/latest/download/maplith-skill.zip)
from the latest release and upload it under **Settings → Capabilities →
Skills**.

## What the plugin reaches

- `app.maplith.com`: the Maplith MCP server and its sign-in;
- `maplith.com`: the guides the skill links to.

The plugin reaches nothing else, and runs no command. The one-command set-up
above (`npx … setup`) is a command you run yourself; it runs your agent's own
plugin commands. The link to `maplith-skill.zip` above is a download you make
yourself in a browser, from this repository's releases on GitHub; no part of
the plugin fetches it.

## More

- Set-up guide: https://maplith.com/docs/own-agent
- Privacy: https://maplith.com/privacy
- Support: support@maplith.com
