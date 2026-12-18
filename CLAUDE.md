# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Git commits

- Commit periodically: make a commit after each sizable piece of work (anything larger than a trivial tweak), rather than batching everything into one commit at the end.
- Start every commit message with a conventional prefix:
  - `feat:` for new functionality
  - `fix:` for bug fixes
  - `docs:` for documentation-only changes
- The commit author must be `lionlife1` only. Before committing, make sure git is configured as:
  ```bash
  git config user.name "lionlife1"
  git config user.email "204797187+lionlife1@users.noreply.github.com"
  ```
- Always merge finished work straight into `main` and push it (Vercel deploys production from `main`). Do not open a pull request unless asked.
- Do not add `Co-Authored-By` trailers or any other attribution lines to commit messages.

## Connectors (MCP)

This project uses the Supabase and Vercel MCP servers, configured in `.mcp.json`.

- **Supabase**: use the Supabase MCP for database work (schema, migrations, RLS policies, queries, logs, edge functions) instead of guessing at the project's state.
- **Vercel**: use the Vercel MCP for deployments, project settings, environment variables, and build/runtime logs.

If either connector is not connected or not authenticated, say so instead of working around it.
