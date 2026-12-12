# Complete setup

Installing this plugin means preparing the complete local production toolchain in one operation: Node.js 20+, locked npm dependencies, Remotion browser, bundled FFmpeg, English Whisper and multilingual Whisper (including Persian). Allow several GB of disk and an internet connection. Google TTS uses built-in Node fetch; no extra SDK, Python or system FFmpeg is needed.

When the user requests installation, that request covers these dependencies. Explain this once, then complete setup without asking separately for npm, Chrome or each model. Merely loading this skill is not an installation request. Reuse authorization already given.

## Windows: install skill and all dependencies

Run from the plugin root:

~~~powershell
.\install-local-skill.ps1
~~~

The installer finds its root dynamically, bootstraps Node via winget if needed, installs in the source engine, warms BOTH Whisper models and runs preflight. Only after success does it register/update Codex and Claude skill guides. Existing voice profiles and scenes are preserved. Installation failures must be reported at installation time; do not claim completion.

## Cross-platform or Gemini workspace

~~~sh
node "EXTENSION/scripts/init-workspace.mjs" all
~~~

Default: WORK = ~/amirho3einai-clips, ENGINE = WORK/.engine. Or explicitly choose the source engine:

~~~sh
node "EXTENSION/scripts/init-workspace.mjs" all --engine "EXTENSION/engine" --work "EXTENSION"
node "EXTENSION/scripts/check-tools.mjs" --engine "EXTENSION/engine" --work "EXTENSION"
~~~

Use the SAME engine path throughout setup, preflight, voice generation and rendering. The source-engine override in an installed skill wins over generic workspace defaults. On macOS/Linux, install Node 20+ using the platform's package manager if missing, as part of the authorized setup.

The all command runs folders → npm ci → browser → speech (both models with inference self-tests) → verify. Repair subcommands remain available. Existing workspace files are preserved; source changes require deliberate updates, not silent overwrite of user work.

## Production

Run read-only preflight before starting a video. Check actual packages, browser launch, FFmpeg executable and both model caches. If anything is missing, report a failed/incomplete installation before script/storyboard production and repair under the setup authorization. Do not discover dependencies halfway through a video. Transcription is local-only and cannot download models. Network access is still required for automatic Google narration; quota, regional access and keys cannot be installed as packages.

Stop on a failed setup step and give its cause. Retry a transient failure at most once. Never substitute a paid provider or another voice automatically.
