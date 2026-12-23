# Contributing

Follow the [Code of Conduct](CODE_OF_CONDUCT.md). Read [ARCHITECTURE.md](../docs/ARCHITECTURE.md)
before you change the renderer.

## Setup

Install:

- Node.js 22.22.2+ or 24.15+ (CI uses 24)
- The Rust toolchain (`rustup`)
- Windows: the MSVC build tools and the WebView2 runtime. `npx tauri info` checks them.
- Linux: the [Tauri v2 system dependencies](https://v2.tauri.app/start/prerequisites/), and
  `xvfb` for headless tests

```bash
npm install
npm start                                  # builds the frontend and runs the app
npm start -- -- -- ../samples/kitchen-sink.md   # opens a file (paths resolve from src-tauri/)
npm run watch                              # rebuilds the frontend on change
```

Close any running MarkReader first. A second launch sends its file to the open window.

To open files from a terminal, run `npm link` once, then `markreader notes.md`.

If cargo fails with *"An Application Control policy has blocked this file"*, see
[KNOWN_ISSUES.md](../docs/KNOWN_ISSUES.md#smart-app-control-blocks-cargo-builds-under-the-user-profile).

## Checks

Run these before you open a PR:

```bash
npm run typecheck
npm run lint
npm run test:unit                          # renderer unit tests, no webview
npm test                                   # builds, then runs the in-app smoke suite
npm run check:version
```

Also run these when you change:

| Change | Command | Notes |
| --- | --- | --- |
| `src/renderer/` | `npm run build:esm && npm run verify:esm` | CI does not run this. To see the stub host, run `npm run serve:esm` and open `http://localhost:8099/stub.html` |
| The backend or packaging | `npm run package:dir && npm run verify:packaged` | Runs the suite against a release binary |
| Visible UI | `npm run screenshots` | Windows only. Updates `metadata/screenshots/`. Do not touch the window while it runs |
| `build/icon.svg` | `npm run icon` | Regenerates `src-tauri/icons/` |

## Writing docs and comments

Keep docs few and short.

- Put a fact next to the code it describes, in that file's comment. Use a doc only for facts
  that span files.
- Write each fact once. Link to it from other places.
- Say what the code does and why. Do not write history, changing numbers or line numbers.
- When you change code, update or delete the text that describes it.
- Use short sentences, the active voice, and one term for one thing
  ([ASD-STE100](https://www.asd-ste100.org) writing rules).
- Write steps as commands. Use lists and tables, not long paragraphs.

| Content | Place |
| --- | --- |
| How the parts fit together | `docs/ARCHITECTURE.md` |
| A platform problem: symptom, cause, fix | `docs/KNOWN_ISSUES.md` |
| A procedure | `.github/CONTRIBUTING.md` |
| Rules for coding agents | `AGENTS.md` |

## Pull requests

PR titles use [Conventional Commits](https://www.conventionalcommits.org) (`feat:`, `fix:`,
`docs:`, `refactor:`, `perf:`, `test:`, `build:`, `ci:`, `chore:`, `revert:`, `style:`). The
title becomes the squashed commit on `main`, and its type sets the release-note label.

## CI and Windows releases

The upstream CI definition is retained for testing. This fork skips the upstream Pages
deployment and automated cross-platform release jobs. Its Windows installers are published
from a verified local build.

1. Update the version in `package.json`, run `npm run check:version -- --fix`, then
   `cargo update -p markreader --manifest-path src-tauri/Cargo.toml` and `npm run check:version`.
2. Update the About page, modification date, notices, README links, and changelog.
3. Run the checks above and build with `npm run package:win`. Close any running copy of
   the Chinese edition before `npm run verify:packaged`.
4. Test the installer payload and compare its notices with `LICENSE` and `licenses/`.
   Tag the verified commit. Publish the matching source, installer and SHA-256 checksums
   together in GitHub Releases.
