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
MODEL = "eleven_multilingual_v2"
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
    """Synthesise `text` (Egyptian Arabic works with the multilingual model) to an mp3 file."""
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
