# Contributing

Thanks for your interest in contributing. This project is new, so the contribution workflow and development commands will be updated as the codebase takes shape.

## Before you start

- For a substantial change, open an issue or discussion first so we can agree on the approach.
- Keep changes focused and explain the problem they solve.
- Never include credentials, private data, or generated secrets in a commit.

## Making a change

1. Create a branch for your work.
2. Make the smallest complete change that addresses the issue.
3. Update documentation when behavior or setup changes.
4. Run the checks relevant to your change. If a check cannot be run, say why in the pull request.
5. Review your diff for unrelated edits, debugging output, and accidental secrets.

## Record agent-assisted commits

Link each commit made during a Codex development session to an Entire checkpoint. After committing, check the commit message with `git show -s --format=%B HEAD`. If the hooks did not add an `Entire-Checkpoint` trailer, use `entire session attach SESSION_ID --agent codex --commit HEAD` with the active Codex session ID. Review Entire’s proposed change before applying it. For unpublished commits, attaching a session changes the local commit hash. Use `entire checkpoint explain --commit HEAD --short` to check the link.

## Pull requests

Open a pull request with:

- A clear summary of the change and its motivation.
- Links to related issues or discussions.
- The checks you ran and their results.
- Screenshots or recordings for user interface changes, when useful.

Please keep pull requests focused and respond to review feedback with follow-up commits. Be respectful and constructive in all project discussions.

## Reporting problems

When reporting a bug, include steps to reproduce it, what you expected to happen, what happened instead, and relevant environment details. Remove secrets and personal information from logs before sharing them.
