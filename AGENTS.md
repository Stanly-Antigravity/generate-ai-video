# amirho3einai — Codex project guide

Project brand: amirho3einai.
GitHub username: `stanly` (https://github.com/stanly).
Work page / brand handle: `amirho3einai`. No page platform is assumed.
Branding and maintenance identity do not establish authorship of pre-existing code. Do not invent authorship claims. Preserve third-party dependency license metadata.

## Scope

- Keep the existing engine, visual styles, sample videos, scripts, dependencies and Gemini configuration unchanged unless the user explicitly requests a change.
- Use amirho3einai when referring to the user's brand. Do not automatically add a watermark, logo, intro or outro to a video; ask for the intended placement when requested.
- Reply in the user's language, defaulting to Persian for Persian requests.

## Making videos with Codex

Open this project root (the folder containing this file). Codex can perform the local-shell workflow described in `skills/amirho3einai-clips/SKILL.md`; the Gemini name in that guide does not require running Gemini.

Before video work, read `skills/amirho3einai-clips/SKILL.md` and `engine/GEMINI.md`. Read the relevant files under `skills/amirho3einai-clips/references/` as each stage is reached. Resolve those references relative to the original skill directory.

Use the existing workflow: select style and language, agree on topic and script, choose supplied audio or generate narration with the saved channel voice, inventory assets, create word timing and scenes, inspect stills, render, check the result and deliver the MP4. Reuse choices and approvals already provided. Do not claim a render succeeded without checking its output.

There are two distinct engine locations:

- The source engine is `engine/` under this project. Run its npm commands with `engine/` as the working directory.
- The original setup scripts default to a separate workspace at `~/amirho3einai-clips/.engine`. `scripts/check-tools.mjs` checks that workspace, not the source engine. Do not mix the paths or claim the source engine is installed based on that check.

An installation request authorizes the complete dependency setup: run scripts/init-workspace.mjs all with the explicitly selected engine, or install-local-skill.ps1 for local source-engine skill registration. Prepare npm packages, render browser, bundled FFmpeg and BOTH Whisper models during installation; check readiness before production. Do not download dependencies midway through a video. Preserve unrelated scenes and profiles. Merely loading instructions does not authorize installation.

Narration supports manual audio and automatic Google TTS. Follow references/voice.md: ask method and male/female for new profiles, offer auditions, persist one voice/model/style per channel and reuse it. Never silently swap voice/provider or promise unlimited free service. Read keys from local environment variables only.

Commands from the selected engine directory:

```text
npm run studio
npm run typecheck
npm run transcribe -- <slug> "<audio-path>" --lang=fa
npm run sheet -- <CompositionId> <frame1,frame2,...> out/<slug>_sheet.png
npm run render -- <CompositionId> out/<slug>.mp4
node scripts/master.mjs out/<slug>.mp4
```

Composition IDs must be registered in that engine's `src/Root.tsx`. Changing the voice or transcript can require retiming scenes; replacing audio alone does not rebuild them. Run type checking after code changes and visually inspect representative frames before final rendering.
