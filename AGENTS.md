# Shared AI Assistant Instructions

This repository contains shared conventions and instructions for AI developer assistants (Claude Code, GitHub Copilot, Codex, Antigravity, etc.).

## Core Project Information

- **Repository**: `@liquidlogiclabs/markdown-mermaidjs-to-pdf`
- **Primary Engine**: Node.js >= 20, CommonJS modules (`require`), Puppeteer-core with Chromium, `marked`, `pdf-lib`, and `mermaid.js`.
- **Purpose**: Batch converts Markdown files with embedded Mermaid diagrams into high-quality PDFs.

## Architecture & Code Conventions

1. **Rendering Pipeline**:
   - `src/root/app/index.js`: CLI entry point, batch processing orchestration, argument parsing via Commander.
   - `src/root/app/converter.js`: Markdown -> HTML -> Puppeteer browser -> Mermaid SVG rendering -> PDF generation -> PDF metadata embedding.
   - `src/root/app/frontmatter.js`: Front matter extraction and parsing (gray-matter/js-yaml).
   - `src/root/app/logger.js`: Winston structured logging.

2. **Diagram Rendering Rules**:
   - Diagrams are rendered inside Puppeteer in the browser context via `window.mermaid.render()`.
   - **Strict Diagram Rendering**: When any diagram fails to render, conversion throws an error immediately unless `STRICT_MERMAID_RENDERING=false`.
   - Supported diagram syntax: Standard markdown triple backtick ````mermaid```` and pandoc ````{ .mermaid }````, including TreeView (`treeView-beta`).
   - Default Mermaid version: Configured in `converter.js` (`12.4.0`) and bundled into Docker image `vendor/mermaid.min.js`.

3. **Validation & Quality Gates**:
   - Always run `npm test` (Jest unit tests) and `npm run lint` (ESLint) before committing.
   - Always verify PDF outputs with `npm run test:verify` (`scripts/verify-pdfs.js`) which inspects binary validity, page count, and embedded vector graphics.
   - Releases (`.github/workflows/release.yml`) require both `test` and `e2e` (PDF verification) jobs to pass.

## Git Workflow & Worktree Lifecycle (Owner Rule: 2026-11-29)

Every agent must follow this lifecycle when completing work on a branch or worktree:
1. **Finish & Merge Locally**:
   - Merge work locally into `main` (or maintenance branch). Confirm with the owner first if confirmation is needed.
   - Do not open PRs on our own code unless specifically requested.
   - **PUSH ONLY ON REQUEST**: Do NOT push `main`, `maintenance`, or any other branch to the remote server unless the owner explicitly asks you to.
2. **Clean Up Worktrees & Branches**:
   - Once merged locally, remove the worktree: `git worktree remove <path>`
   - Delete the local branch: `git branch -d <branch>`
   - Only delete a remote tracking branch if the owner previously asked to push one.
3. **Safety Checks**:
   - Before deleting, verify with `git status` and `git cherry <base> <branch>` to ensure no uncommitted or unmerged work is lost.
   - Never use `-D` or `--force` over unmerged work.
   - If work is unfinished or blocked, retain the branch/worktree and inform the owner why.

## BMAD Method & LiquidLogicLabs Extensions (l3io)

This repository includes BMad framework modules (`_bmad/`) and LiquidLogicLabs PM extensions:
- **PM State**: Machine-managed state tree in `_bmad/state/`. Do not edit manually.
- **Key Skills**:
  - `/l3io-help`: Recommend next action from state.
  - `/l3io-plan`: Validate readiness, elaborate stories, estimate.
  - `/l3io-execute`: Execute plan (dev, review, QA, fix loop).
  - `/l3io-doctor`: State diagnostics and housekeeping.
- **Copilot**: Configured in `.github/copilot-instructions.md`.
- **Claude & Agents**: Configured via `.agents/` and `.claude/`.
