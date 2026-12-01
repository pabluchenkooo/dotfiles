# dotfiles

This repo is public. Everything here must work on any of my machines (macOS and Debian/Ubuntu).

## Rules

- No machine-specific or personal data in tracked files: no absolute home paths (`/Users/<name>`, `/home/<name>`), usernames, hostnames, IPs, emails or keys. Use `$HOME`/`~`.
- Guard anything optional so it is a no-op where the tool or path is missing (`[[ -d … ]] &&`, `command -v … &&`, `[[ "$OSTYPE" == darwin* ]]`).
- Machine-specific settings go in untracked files: `~/.zshrc.local`, `~/.zprofile.local`; secrets in `~/.secrets.zsh` or a project `.envrc`.
- Installers (Docker Desktop, gcloud, …) append to `~/.zshrc`, which is a symlink into this repo. Before committing, check `git diff zsh/` and move such lines into a generic guarded form or into `*.local`.
- New tool configs: add a `links_<name>` (and `install_<name>` if needed) in `install.sh`, list it in `COMPONENTS` and in the README.
