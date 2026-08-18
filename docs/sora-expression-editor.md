# Sora expression editor

The visual editor lives at `/sora-editor/`. It reads the same dialogue data as
the homepage and writes a homepage-compatible `galgame.json`.

## Editing one line

1. Select a line from the library on the left.
2. Play the voice line or drag the playhead to the exact emotional turn.
3. Choose **＋ 当前时间添加** to create a cue.
4. Pick an expression and a motion in the inspector on the right.
5. Fine-tune the cue by dragging its marker or editing the time field.
6. Use **下载 JSON** for a copy, or **保存到文件** and select
   `_data/galgame.json` to update the homepage source directly.

The editor keeps a browser-local draft automatically. **恢复原稿** discards
that draft and reloads the JSON embedded in the current build. Undo and redo
are also available with `Ctrl+Z` and `Ctrl+Shift+Z`.

## Available expressions

- `neutral` — normal conversation
- `thoughtful` — reflective or analytical
- `smile` — lightly playful
- `soft` — gentle or reassuring
- `surprised` — a short reaction
- `happy` — openly pleased
- `curious` — interested or questioning
- `bashful` — shy or slightly embarrassed
- `worried` — concern or hesitation
- `focused` — serious and precise
- `delighted` — an especially bright reaction

Every expression has matching open, half-closed, and closed-eye assets. Blink
timing remains independent of expression cues, so editing a cue never creates
a white full-frame flash.

## Direction rules

- Keep one cue for most short lines.
- Use two cues when a long line has a clear semantic or emotional turn.
- Treat three cues as the practical maximum for one answer.
- Prefer `still`, `nod`, or `tilt`; reserve `bounce`, `shake`, and `enter` for
  moments where the motion supports the spoken meaning.
- Listen to the complete sentence after editing. A good cue should feel like a
  reaction to the wording, not a slideshow transition.

## Local preview

Rebuild both the homepage and the editor after saving:

```powershell
.\tools\galgame\build-preview.ps1
```

Then open `http://127.0.0.1:4173/sora-editor/` while serving `_site` on port
4173. Reload the page after every build because the preview server does not
provide hot reload.
