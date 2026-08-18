"""Audit generated Sora dialogue for omissions, abrupt endings, and long gaps."""

from __future__ import annotations

import argparse
import difflib
import json
import re
import subprocess
import sys
from pathlib import Path

from faster_whisper import WhisperModel


def dialogue_lines(data: dict):
    for key in ("assistantGreeting", "intro"):
        line = data.get(key)
        if line and line.get("audio"):
            yield line
    for topic in data.get("topics", []):
        for question in topic.get("questions", []):
            line = question.get("answer", {})
            if line.get("audio"):
                yield line


def normalize(text: str) -> str:
    return re.sub(r"[^0-9A-Za-z\u3040-\u30ff\u3400-\u9fff]", "", text).lower()


def media_duration(path: Path) -> float:
    result = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    return float(result.stdout.strip())


def silence_gaps(path: Path) -> list[tuple[float, float]]:
    result = subprocess.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-nostats",
            "-i",
            str(path),
            "-af",
            "silencedetect=noise=-42dB:d=0.35",
            "-f",
            "null",
            "-",
        ],
        capture_output=True,
        text=True,
        check=False,
    )
    starts = [float(value) for value in re.findall(r"silence_start: ([0-9.]+)", result.stderr)]
    ends = [float(value) for value in re.findall(r"silence_end: ([0-9.]+)", result.stderr)]
    gaps = []
    for start, end in zip(starts, ends):
        gaps.append((start, end))
    return gaps


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--dialogue", type=Path, required=True)
    parser.add_argument("--audio-dir", type=Path, required=True)
    parser.add_argument("--model", default="base")
    parser.add_argument("--only", action="append", default=[])
    args = parser.parse_args()

    data = json.loads(args.dialogue.read_text(encoding="utf-8"))
    lines = list(dialogue_lines(data))
    if args.only:
        selected = set(args.only)
        lines = [line for line in lines if line["audio"] in selected]

    model = WhisperModel(args.model, device="cpu", compute_type="int8", local_files_only=True)
    results = []
    for line in lines:
        path = args.audio_dir / line["audio"]
        duration = media_duration(path)
        segments, _ = model.transcribe(
            str(path),
            language="ja",
            beam_size=5,
            word_timestamps=True,
            vad_filter=False,
            condition_on_previous_text=False,
        )
        segment_list = list(segments)
        transcript = "".join(segment.text.strip() for segment in segment_list)
        spoken_end = max((segment.end for segment in segment_list), default=0.0)
        spoken_text = line.get("ttsJa", line["ja"])
        ratio = difflib.SequenceMatcher(None, normalize(spoken_text), normalize(transcript)).ratio()
        gaps = silence_gaps(path)
        internal_gaps = [
            round(end - start, 2)
            for start, end in gaps
            if start > 0.25 and end < duration - 0.25
        ]
        tail = round(duration - spoken_end, 2)
        flags = []
        if ratio < 0.62:
            flags.append("LOW_MATCH")
        if tail < 0.08:
            flags.append("ABRUPT_TAIL")
        if internal_gaps and max(internal_gaps) > 1.2:
            flags.append("LONG_GAP")
        results.append(
            {
                "audio": line["audio"],
                "duration": round(duration, 2),
                "spoken_end": round(spoken_end, 2),
                "tail": tail,
                "match": round(ratio, 3),
                "internal_gaps": internal_gaps,
                "flags": flags,
                "expected": spoken_text,
                "transcript": transcript,
            }
        )

    print(json.dumps(results, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
