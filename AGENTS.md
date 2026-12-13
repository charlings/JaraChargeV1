<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## JaraCharge

Read `specs/00-overview.md` before any work, then the milestone file being built
(`specs/m1-…` to `specs/m8-…`). One milestone per branch and pull request; stop when its
"Done when" checks pass.

- Next.js 16: check `node_modules/next/dist/docs/` before using an API.
- Data model source of truth: `supabase/migrations/`. Add new migrations; never edit applied ones.
- Run `npm run check`, `npm run build`, and `npm run test:db` when SQL changes.
- Commit messages, pull request titles and descriptions: short and plain. No trailers.
- Push branches only. Don't open pull requests, issues or comments from tools; share the branch's
  compare link and the owner opens the pull request.
