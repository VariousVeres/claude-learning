# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

A personal learning sandbox for the Claude API / Anthropic TypeScript SDK. Each folder under `claude-platform-101/` is an independent, single-purpose example script — not an application. There are no tests, no linter, and no build step. Code comments are written in Ukrainian; keep that convention when editing or adding explanatory comments.

## Running things

- Root scripts (everything except `claude-api-chat/`) use the root `package.json` (ESM, `@anthropic-ai/sdk`, `zod`). Install with `npm install` at the repo root, then run a file directly with Node 26's built-in TypeScript support: `node claude-platform-101/<folder>/<file>.ts` (or `npx tsx <file>`). Scripts use top-level `await`.
- All scripts read `ANTHROPIC_API_KEY` from the environment. `mcp_server/mcp.ts` also requires `GITHUB_MCP_TOKEN`.
- `claude-api-chat/` is a separate npm project with its own `package.json` and a much older SDK version (`^0.135.0` vs root `^1.5.0`). From that folder: `npm install`, `npm start` (or `npm run dev` for watch mode), `npm run typecheck`. It loads the key from `claude-api-chat/.env.local` and serves `index.html` on http://localhost:8000, proxying questions to Claude so the key never reaches the browser.

## Examples and how they relate

- `training-ground/` — basic `messages.create` calls (model comparison, response properties).
- `minimal-working-agent/` — client-side tool use: a manual tool-use loop (`min_working_agent.ts`) vs the SDK tool runner (`min_working_agent_with_toolrunner.ts`), plus built-in server tools. `tempCodeRunnerFile.ts` is a VS Code Code Runner artifact, not real code.
- `mcp_server/` — the Messages API MCP connector (`mcp_servers` + `mcp_toolset`, beta `mcp-client-2025-11-20`) against GitHub's remote MCP server, with tools allowlisted via `default_config: { enabled: false }`.
- `skills/` — uploads the custom skill in `status-report-skill/` (`client.skills.create`), then attaches it via `container.skills` and runs it over `activity-log.txt`. Paths resolve from `import.meta.dirname`, so it works from any cwd.
- `managed_agent/` — Claude Managed Agents (`client.beta.agents` / `environments` / `sessions`). This is a **three-step flow**: run `agent.ts` and `environment.ts` once each (they create persistent resources in the Anthropic account and print IDs), then paste those IDs into the hardcoded `AGENT_ID` / `ENVIRONMENT_ID` constants in `session.ts`, which is the per-run script. `session.ts` opens the event stream *before* sending the `user.message`, and answers `always_ask` tool permission requests interactively via readline with `user.tool_confirmation` events.

When adding a new example, follow the existing pattern: a new folder under `claude-platform-101/` with standalone `.ts` scripts using the root dependencies.
