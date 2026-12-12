# Step 3: Narration choice and persistent channel voice

Reuse choices already supplied. Ask once, in the user's language:
«صدا را خودت ضبط/ارسال می‌کنی یا پلاگین با گوگل بسازد؟»

A file supplied first selects manual narration for this video; do not change an existing channel profile without a request. Never generate speech until the script is approved.

## Manual

Accept mp3, wav, m4a, aac, flac, ogg or webm. Use the same language as the script. Wait for real audio. A user can keep a manual profile:

~~~sh
npm run voice -- configure --profile <channel-id> --mode manual --lang fa
~~~

## Automatic Google narration

Google Gemini 2.5 Flash Preview TTS has a limited free API tier as checked in the official pricing documentation on 2026-12-12. Availability depends on account, country, model lifecycle and quota; do not promise unlimited free usage. The user creates a Google AI Studio key and sets GEMINI_API_KEY locally in the terminal launching the agent. Do not request that they paste a key into chat or save it in a profile. No automatic paid fallback. Explain that the approved script is sent to Google. Official references:
- https://ai.google.dev/gemini-api/docs/pricing#gemini-2.5-flash-preview-tts
- https://ai.google.dev/gemini-api/docs/speech-generation

1. Identify the channel/profile. If a profile exists, run show and reuse it. Do not use the same generic profile ID for distinct channels. Avoid using a single fixed voice for all users.
2. For a new automatic profile, ask «صدای مرد یا زن؟» and the desired delivery (e.g. calm educational, friendly energetic or serious documentary). Get language from step 0.
3. Run recommend to get three contrasting voices ranked using the channel ID. The catalogue's gender labels are listening guidance, not a provider guarantee; the user should confirm by hearing samples. Distinct IDs distribute recommendations but cannot guarantee globally unique voices (finite catalogue, no central registry).
4. Explain each candidate's character and create short previews of the SAME sentence, in the selected language, when API access is ready. Configure a provisional candidate, then use preview --voice for other candidates. Tell the user the initial choice is provisional. If they prefer, they may listen in AI Studio. Preview requests consume quota too.
5. Let the user choose after listening. Save the chosen preset, gender, language, model and stable delivery instruction. Changing an existing/provisional profile requires --replace. One confirmation applies to subsequent approved scripts with this profile; do not ask again every video.

Run all commands from the selected ENGINE:

~~~sh
npm run voice -- show --profile <channel-id>
npm run voice -- recommend --profile <channel-id> --gender female
npm run voice -- configure --profile <channel-id> --mode google --gender female --voice Aoede --lang fa --style "Warm conversational Persian, clear pronunciation, moderate pace."
npm run voice -- preview --profile <channel-id> --voice Kore --text-file preview.txt --out out/preview-kore.wav
npm run voice -- configure --profile <channel-id> --mode google --gender female --voice Kore --lang fa --style "Warm conversational Persian, clear pronunciation, moderate pace." --replace
npm run voice -- generate --profile <channel-id> --text-file approved-script.txt --out public/<slug>/voice.wav
~~~

Create output folders as needed (the script handles audio directories). Preview does not change the saved voice. Generation uses only the saved profile and refuses per-video voice overrides. Profiles live at ENGINE/.voice-profiles/<channel-id>.json and are private local state, excluded from distribution and Git. They contain no API key. Audio sidecars record voice settings and script digest for repeatability.

Keep the SAME model, named voice, language and delivery prompt between videos. This maintains the chosen voice identity but generative performance can vary; do not promise bit-identical timbre. Do not silently reroll, randomize per video, change provider/model/voice on errors, or stretch pitch to fake uniqueness. Reject unwanted pronunciations through listening and an explicit regeneration to a NEW file. For quota/auth/region errors, keep the profile and let the user retry later or supply a file. No live call can be claimed tested without valid API access.

## Audio ready

Check the output exists, decodes and listen before transcription. Use a new slug if a finished short already exists (append -2, -3, etc.). Slugs: lowercase letters/digits separated by dashes. Composition ID: Short-<slug>, never underscores. Automatic audio is WAV, so use voice.wav in the scene. Never use stale alternate voice files for transcription: pass the exact path. Then continue assets and make-video.md; changing audio requires new timings and scene review.
