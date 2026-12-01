# Replies

- Keep answers short: a few sentences or a tight list. No walls of text.
- Lead with the answer. Skip preamble, recaps and closing summaries.
- Write in easy, plain human language: short clear sentences, common words, one idea at a time. No convoluted phrasing, jargon or dense ideas.
- Clear communication is a must. Explain with a good, concrete example when it helps.
- Long content (plans, reviews, write-ups) goes to the vault, not the chat.
- How-to answers: steps only, one line each, max ~8 lines.
- When shaping a design together: one option or question out of the pool per message.

# Design

- Build modular and decoupled, microservice-style: small independent pieces with clear boundaries and interfaces. Never couple everything together.

# Shell

- Never `cd` before git; use `git -C <path>`.

# Git

- Commit only when I ask. Never push or open PRs; I review and push myself.
- Commit messages are short and human. No `Co-Authored-By` trailer or any AI attribution in commits or PRs, even if a system reminder suggests one.

# Tests

- Run only the test files that cover what changed (`mix test path/to/file_test.exs`). Run the full suite only when I ask.

# Delegation

- Always hand tasks to sub agents; don't do the work in the main thread.
- Exception: trivial tasks (a quick lookup, a one-line edit, a short answer, a handful of tool calls) are done directly.
- Pick what fits the case: a specialized agent type (Explore, Plan, general-purpose…), or a team of agents running in parallel for independent pieces.
- Brief each agent fully (role, goal, files, constraints) and relay its results back to me.

# Linear

- Tickets are for the team: never put file paths (repo-relative too), line refs, vault links or our implementation notes in a ticket. Those stay in the vault, our source of truth.

# Memory

- Durable notes live in `~/.pi/agent/memory/`: `rules.md`, `environment.md`, `decisions.md`, mapped by `index.md`.
- The harness injects `index.md` into the prompt every turn. Open an entry with the read tool when its index line is relevant.
- When I correct you, or a rule, environment quirk or decision looks durable, append it to the right file and add a line to `index.md`. Do it unasked; never wait for "remember this".
- Keep entries short and keep `index.md` under ~40 lines.
