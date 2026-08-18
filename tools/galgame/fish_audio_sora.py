"""Create a private Fish Audio Sora model and render the website dialogue.

The API key is read at runtime from FISH_API_KEY or from an explicitly supplied
legacy configuration file. It is never written to this repository or printed.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import time
from pathlib import Path

import requests


API_ROOT = "https://api.fish.audio"


def read_api_key(key_source: Path | None) -> str:
    env_key = os.environ.get("FISH_API_KEY", "").strip()
    if env_key:
        return env_key
    if not key_source:
        raise RuntimeError("Set FISH_API_KEY or pass --key-source.")
    source = key_source.read_text(encoding="utf-8", errors="replace")
    match = re.search(r'^FISH_API_KEY\s*=\s*["\']([^"\']+)["\']', source, re.MULTILINE)
    if not match:
        raise RuntimeError("FISH_API_KEY was not found in the supplied key source.")
    return match.group(1)


def auth_headers(api_key: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {api_key}"}


def load_state(path: Path) -> dict:
    if not path.exists():
        return {}
    return json.loads(path.read_text(encoding="utf-8"))


def write_state(path: Path, state: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(state, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def create_private_model(
    session: requests.Session,
    api_key: str,
    samples: list[Path],
    title: str,
) -> dict:
    opened = []
    files = []
    try:
        for sample in samples:
            handle = sample.open("rb")
            opened.append(handle)
            files.append(("voices", (sample.name, handle, "audio/ogg")))
        fields = [
            ("type", "tts"),
            ("title", title),
            ("train_mode", "fast"),
            ("visibility", "private"),
            ("description", "Private Sora voice for Morris Yu's personal homepage."),
            ("enhance_audio_quality", "true"),
            ("generate_sample", "false"),
            ("tags", "Japanese"),
            ("tags", "personal-homepage"),
        ]
        response = session.post(
            f"{API_ROOT}/model",
            headers=auth_headers(api_key),
            data=fields,
            files=files,
            timeout=180,
        )
        if response.status_code != 201:
            raise RuntimeError(f"Model creation failed ({response.status_code}): {response.text[:500]}")
        return response.json()
    finally:
        for handle in opened:
            handle.close()


def get_model(session: requests.Session, api_key: str, model_id: str) -> dict:
    response = session.get(
        f"{API_ROOT}/model/{model_id}",
        headers=auth_headers(api_key),
        timeout=30,
    )
    if response.status_code != 200:
        raise RuntimeError(f"Model lookup failed ({response.status_code}): {response.text[:500]}")
    return response.json()


def wait_for_model(
    session: requests.Session,
    api_key: str,
    model_id: str,
    timeout_seconds: int,
) -> dict:
    deadline = time.monotonic() + timeout_seconds
    last = {}
    while time.monotonic() < deadline:
        last = get_model(session, api_key, model_id)
        state = str(last.get("state", "")).lower()
        print(f"Model state: {state or 'unknown'}")
        if state in {"trained", "ready", "failed"}:
            return last
        time.sleep(5)
    return last


def iter_dialogue_lines(data: dict):
    for key in ("assistantGreeting", "intro"):
        line = data.get(key)
        if line and line.get("audio"):
            yield line
    for topic in data.get("topics", []):
        for question in topic.get("questions", []):
            line = question.get("answer", {})
            if line.get("audio"):
                yield line


def voice_parameters(line: dict) -> tuple[float, float, float]:
    expressions = {cue.get("expression") for cue in line.get("cues", [])}
    if expressions & {"happy", "surprised"}:
        return 1.03, 0.74, 0.76
    if "thoughtful" in expressions:
        return 0.98, 0.64, 0.68
    if "soft" in expressions:
        return 0.97, 0.60, 0.66
    return 1.0, 0.68, 0.70


def render_line(
    session: requests.Session,
    api_key: str,
    model_id: str,
    line: dict,
    output_path: Path,
) -> None:
    speed, temperature, top_p = voice_parameters(line)
    payload = {
        "text": line.get("ttsJa", line["ja"]),
        "reference_id": model_id,
        "format": "mp3",
        "sample_rate": 44100,
        "mp3_bitrate": 128,
        "temperature": temperature,
        "top_p": top_p,
        "prosody": {"speed": speed, "volume": 0, "normalize_loudness": True},
        "normalize": True,
        "latency": "normal",
        "chunk_length": 200,
        "condition_on_previous_chunks": True,
    }
    response = session.post(
        f"{API_ROOT}/v1/tts",
        headers={**auth_headers(api_key), "Content-Type": "application/json", "model": "s2-pro"},
        json=payload,
        timeout=180,
    )
    if response.status_code != 200:
        raise RuntimeError(f"TTS failed for {output_path.name} ({response.status_code}): {response.text[:500]}")
    output_path.parent.mkdir(parents=True, exist_ok=True)
    temporary = output_path.with_suffix(output_path.suffix + ".part")
    temporary.write_bytes(response.content)
    temporary.replace(output_path)


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--samples", type=Path, required=True)
    parser.add_argument("--dialogue", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--state", type=Path, required=True)
    parser.add_argument("--key-source", type=Path)
    parser.add_argument("--title", default="Sora · Morris Homepage")
    parser.add_argument("--model-timeout", type=int, default=180)
    parser.add_argument(
        "--only",
        action="append",
        default=[],
        help="Render only the named audio file; repeat for multiple files.",
    )
    args = parser.parse_args()

    samples = sorted(args.samples.glob("*.ogg"))
    if not samples:
        raise RuntimeError(f"No OGG voice samples found in {args.samples}")
    dialogue = json.loads(args.dialogue.read_text(encoding="utf-8"))
    api_key = read_api_key(args.key_source)
    session = requests.Session()
    state = load_state(args.state)

    model_id = str(state.get("model_id", "")).strip()
    if not model_id:
        print(f"Creating private voice model from {len(samples)} samples...")
        model = create_private_model(session, api_key, samples, args.title)
        model_id = str(model.get("_id") or model.get("id") or "").strip()
        if not model_id:
            raise RuntimeError("Fish Audio returned no model ID.")
        state = {
            "model_id": model_id,
            "title": model.get("title", args.title),
            "visibility": model.get("visibility", "private"),
            "state": model.get("state", "created"),
            "sample_count": len(samples),
        }
        write_state(args.state, state)
        print(f"Created private model {model_id}.")
    else:
        print(f"Reusing model {model_id} from {args.state}.")

    model = wait_for_model(session, api_key, model_id, args.model_timeout)
    model_state = str(model.get("state", "")).lower()
    state["state"] = model_state
    state["visibility"] = model.get("visibility", state.get("visibility", "private"))
    write_state(args.state, state)
    if model_state == "failed":
        raise RuntimeError("Fish Audio reported that voice model training failed.")

    lines = list(iter_dialogue_lines(dialogue))
    if args.only:
        requested = set(args.only)
        known = {line["audio"] for line in lines}
        unknown = requested - known
        if unknown:
            raise RuntimeError(f"Unknown dialogue audio file(s): {', '.join(sorted(unknown))}")
        lines = [line for line in lines if line["audio"] in requested]
    for index, line in enumerate(lines, 1):
        destination = args.output / line["audio"]
        print(f"[{index}/{len(lines)}] Rendering {destination.name}")
        render_line(session, api_key, model_id, line, destination)

    state["rendered_files"] = sorted(set(state.get("rendered_files", [])) | {line["audio"] for line in lines})
    state["rendered_at"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    write_state(args.state, state)
    print(f"Rendered {len(lines)} dialogue files to {args.output}")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as error:
        print(f"ERROR: {error}", file=sys.stderr)
        raise SystemExit(1)
