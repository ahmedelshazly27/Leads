"""Voice-over in the user's own cloned voice via ElevenLabs (Instant Voice Cloning + multilingual TTS).

The API key is read from the ELEVENLABS_API_KEY environment variable only (never stored in the repo).
Samples are the user's own clean speech extracted from their footage (<project>/vo/voice_samples/).
"""
from __future__ import annotations

import json
import os
from pathlib import Path

import requests

API = "https://api.elevenlabs.io/v1"
MODEL = "eleven_v4"          # Eleven v4: expressive, reads [audio tags] such as [excited] or [whispers] for tone
TIMEOUT = 180


def _key() -> str:
    key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    if not key:
        raise RuntimeError("ELEVENLABS_API_KEY is not set: export it in your shell (never commit it)")
    return key


def _check(r: requests.Response) -> requests.Response:
    if r.status_code >= 400:
        raise RuntimeError(f"ElevenLabs {r.status_code}: {r.text[:300]}")
    return r


def clone_voice(name: str, samples: list[Path], description: str = "") -> str:
    """Create an instant voice clone from sample files; returns the voice_id."""
    files = [("files", (p.name, p.read_bytes(), "audio/wav")) for p in samples]
    r = _check(requests.post(f"{API}/voices/add", headers={"xi-api-key": _key()},
                             data={"name": name, "description": description}, files=files, timeout=TIMEOUT))
    return r.json()["voice_id"]


def speak(voice_id: str, text: str, out: Path, stability: float = 0.45, similarity: float = 0.85,
          style: float = 0.25) -> Path:
    """Synthesise `text` to an mp3. With Eleven v4, bracketed audio tags in the text ([calm], [excited]) set the tone."""
    body = {"text": text, "model_id": MODEL,
            "voice_settings": {"stability": stability, "similarity_boost": similarity, "style": style,
                               "use_speaker_boost": True}}
    r = _check(requests.post(f"{API}/text-to-speech/{voice_id}", headers={"xi-api-key": _key(),
                             "Content-Type": "application/json", "Accept": "audio/mpeg"},
                             data=json.dumps(body), timeout=TIMEOUT))
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_bytes(r.content)
    return out


def ensure_voice(project: Path, name: str = "my-voice") -> str:
    """Reuse the clone recorded in <project>/vo/voice.json, or create it from vo/voice_samples/*.wav."""
    meta = project / "vo" / "voice.json"
    if meta.exists():
        return json.loads(meta.read_text())["voice_id"]
    samples = sorted((project / "vo" / "voice_samples").glob("*.wav"))
    if not samples:
        raise RuntimeError("no samples in vo/voice_samples/")
    vid = clone_voice(name, samples, "the creator's own voice, Egyptian Arabic")
    meta.write_text(json.dumps({"voice_id": vid, "samples": [p.name for p in samples]}, indent=1))
    return vid


def _duration(path: Path) -> float:
    import subprocess
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                         capture_output=True, text=True, check=True).stdout
    return float(out.strip())


def voice_track(voice_id: str, lines: list[tuple[float, str]], out: Path, gap: float = 0.15) -> list[dict]:
    """One line per caption: each line is synthesised on its own (so v4 tags set its tone) and placed at its start
    time; a line that would overlap the previous one is pushed later. Returns the actual placements."""
    import subprocess
    parts, placed, t_free = [], [], 0.0
    for k, (start, text) in enumerate(lines):
        mp3 = out.parent / f"{out.stem}_{k:02d}.mp3"
        if not mp3.exists():
            speak(voice_id, text, mp3)
        at = max(start, t_free)
        d = _duration(mp3)
        placed.append({"line": k, "start": round(at, 2), "end": round(at + d, 2), "text": text})
        parts.append((mp3, at))
        t_free = at + d + gap
    inputs = [a for p, _ in parts for a in ("-i", str(p))]
    chains = "".join(f"[{i}:a]adelay={int(at * 1000)}:all=1[a{i}];" for i, (_, at) in enumerate(parts))
    mix = "".join(f"[a{i}]" for i in range(len(parts))) + f"amix=inputs={len(parts)}:normalize=0"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *inputs, "-filter_complex", chains + mix,
                    "-ar", "48000", str(out)], check=True)
    (out.with_suffix(".json")).write_text(json.dumps(placed, ensure_ascii=False, indent=1))
    return placed
