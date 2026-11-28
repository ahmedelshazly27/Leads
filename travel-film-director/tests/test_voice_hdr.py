import json
import subprocess

import numpy as np

from tfd.editing.hdr import hlg_to_sdr
from tfd.voice import elevenlabs as el


def test_hlg_to_sdr_is_monotone_and_bounded():
    ramp = np.linspace(0, 1, 101, dtype=np.float32)
    rgb = np.repeat(ramp[None, :, None], 3, -1)
    out = hlg_to_sdr(rgb)[0, :, 0]
    assert np.all(np.diff(out) >= -1e-6) and out.min() >= 0 and out.max() <= 1
    # reference white (75% HLG) sits below SDR white, leaving room for highlights
    assert 0.7 < out[75] < 0.95


def test_voice_track_places_lines_without_overlap(tmp_path, monkeypatch):
    def fake_speak(_vid, _text, out):
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "lavfi", "-i", "sine=f=440:d=2.0", str(out)],
                       check=True)
        return out
    monkeypatch.setattr(el, "speak", fake_speak)
    placed = el.voice_track("v", [(0.0, "a"), (1.0, "b"), (5.0, "c")], tmp_path / "vo.wav")
    assert placed[1]["start"] >= placed[0]["end"]          # pushed past the first line
    assert placed[2]["start"] == 5.0
    assert json.loads((tmp_path / "vo.json").read_text())[0]["line"] == 0
    assert (tmp_path / "vo.wav").stat().st_size > 0
