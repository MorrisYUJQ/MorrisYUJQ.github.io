# Galgame asset pipeline

The public site contains only the selected, licensed derivatives listed in
`asset-manifest.yml`. Original archives and voice-training clips must remain
outside the repository.

## 1. Prepare selected assets

Install GARbro, then run:

```powershell
.\tools\galgame\extract-assets.ps1 `
  -GameRoot "C:\path\to\PURE×CONNECT" `
  -GarbroRoot "C:\path\to\GARbro"
```

The script extracts only the declared Sora body, facial layers, background,
and private voice samples. The warm face/blush layer is drawn first, followed
by the eyes, mouth, and the actual `s` eyebrow layer; the translucent front
hair overlay is drawn last. Do not alpha-subtract the `b` bitmap from the face:
that washes out the eyes and erases most of the brows.
Each expression also receives open, half-closed, and closed-eye complete
sprites from the original three-frame eye sheet under
`assets/galgame/character/sprites`; the source layers remain in the ignored
`tools/galgame/work` directory.
Review all derivatives before publishing them.

When the source layers already exist under `tools/galgame/work`, rebuild only
the public composites with:

```powershell
.\tools\galgame\extract-assets.ps1 -ComposeOnly
```

## 2. Direct expressions visually

Build the local site and open `/sora-editor/` to edit the expression and
motion cues for every spoken line on a visual timeline. The editor supports
dragging cue markers, live sprite preview, audio playback, undo/redo, local
drafts, JSON import, and homepage-compatible JSON export.

See `docs/sora-expression-editor.md` for the editing workflow and direction
rules.

## 3. Inspect original scene timing

`analyze-bgi.ps1` reads BGI V1 scenario bytecode without changing the game
files. Its JSON-lines output can be correlated with the disassembled
`_DrawBS`, `_MoveBS`, `_MoveRepeatBS`, and `StartShakingOfWindowSx` functions
used to tune the web implementation:

```powershell
.\tools\galgame\analyze-bgi.ps1 `
  .\tools\galgame\work\reverse\scenario\sora_02
```

The web motions intentionally use discrete translations from these calls.
They do not add continuous breathing, rotation, or squash-and-stretch that
the original presentation does not perform.

## 4. Create a private Fish Audio model

Copy approved training clips into the ignored `tools/galgame/private`
directory and configure the API key in the current shell:

```powershell
$env:FISH_API_KEY = "your-key"
.\tools\galgame\generate-voice.ps1 -Mode CreateModel
```

Keep the returned model private. Set its ID only in the current shell:

```powershell
$env:FISH_VOICE_MODEL_ID = "private-model-id"
.\tools\galgame\generate-voice.ps1 -Mode Generate
```

The generation command reads `_data/galgame.json` and writes the requested
MP3 files to `assets/galgame/audio`. After every file has been reviewed,
change `audioReady` in `_data/galgame.json` to `true`. API keys, model IDs,
training samples, and API response files are ignored and must never be
committed.

The current homepage voice was produced with the newer combined helper. It
creates a private fast-clone model when the state file has no model ID, waits
for training, and renders every `audio` entry in the dialogue JSON:

```powershell
python .\tools\galgame\fish_audio_sora.py `
  --samples "D:\desktop\sora-voice-samples" `
  --dialogue ".\_data\galgame.json" `
  --output ".\assets\galgame\audio" `
  --state "D:\desktop\sora-voice-samples\fish-audio-model.json"
```

Prefer `FISH_API_KEY` in the current shell. `--key-source` exists only for
reading an explicitly selected legacy local configuration at runtime; the
helper never prints or copies the key. Keep the state file beside the private
samples rather than inside this public site.
