"""Render a vertical short (1080x1920) from a spec: an ordered list of segments, each a picture range from one
clip and optionally a sound range from another (J/L cuts), graded shot by shot (shotgrade), reframed on the
speaker, with Egyptian Arabic captions and a hook title.

Spec (JSON):
{"title": "...", "out": "renders/shorts/01.mp4", "hook": {"text": "...", "until": 3.0},
 "end_card": {"text": "...", "seconds": 3.0},
 "segments": [{"pic": "<clip file>", "in": 32.5, "out": 35.9,           # picture
               "aud": "<clip file>", "aud_in": 0.0,                     # optional sound source (default: picture)
               "proxy": "<LRF for analysis>", "kind": "day", "log": true,
               "zoom": [1.0, 1.08], "x": 0.5,                          # optional fixed framing centre (0..1)
               "captions": [[0.0, 1.1, "ماشي يا جماعة"], ...]}]}       # times in the SOUND clip's seconds
"""
from __future__ import annotations

import json
import shutil
import subprocess
import tempfile
from pathlib import Path

import cv2
import numpy as np

from ..editing import shotgrade as sg
from ..editing import djigrade as dg
from ..editing import look as lk
from ..editing.hdr import hlg_to_sdr
from .captions import Caption, bilingual_layer, caption_layer, composite, hook_box_layer, title_layer

LOOKS_DIR = Path(__file__).resolve().parents[3] / "data" / "assets" / "looks"

W, H, FPS = 1080, 1920, 25
STAT_STEP = 0.5          # seconds between grade measurements
AUDIO_FADE = 0.012
HDR_EXPOSURE = 0.55     # iPhone HLG: reference white lands at a calm SDR level, highlights roll off


def _ffmpeg() -> str:
    exe = shutil.which("ffmpeg")
    if not exe:
        raise RuntimeError("ffmpeg not found on PATH")
    return exe


def _probe(path: str) -> tuple[int, int]:
    """Displayed (width, height): phone clips store a 90-degree rotation that FFmpeg applies on decode."""
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                          "stream=width,height:stream_side_data=rotation", "-of", "json", path],
                         capture_output=True, text=True, check=True).stdout
    st = json.loads(out)["streams"][0]
    rot = next((abs(int(d.get("rotation", 0))) for d in st.get("side_data_list", []) if "rotation" in d), 0)
    w, h = int(st["width"]), int(st["height"])
    return (h, w) if rot % 180 == 90 else (w, h)


def _sample(path: str, t0: float, t1: float, step: float) -> list[tuple[float, np.ndarray]]:
    """Small RGB float frames at regular times (from the proxy when given: same signal, fast to read)."""
    cap = cv2.VideoCapture(path)
    fps = cap.get(cv2.CAP_PROP_FPS) or FPS
    out, t = [], t0
    while t <= t1 + 1e-6:
        cap.set(cv2.CAP_PROP_POS_FRAMES, int(round(t * fps)))
        ok, img = cap.read()
        if ok:
            img = cv2.resize(img, (640, int(640 * img.shape[0] / img.shape[1])))
            out.append((t, cv2.cvtColor(img, cv2.COLOR_BGR2RGB).astype(np.float32) / 255))
        t += step
    cap.release()
    return out


def face_track(frames: list[np.ndarray], default: float = 0.5) -> list[float]:
    """Horizontal face centre (0..1) per sample, gaps filled from neighbours, smoothed (a slow operator pan,
    not a jittery tracker). Without any face: the default everywhere."""
    xs = []
    for f in frames:
        face = sg.find_face(f)
        xs.append(None if face is None else (face[0] + face[2] / 2) / f.shape[1])
    known = [i for i, v in enumerate(xs) if v is not None]
    if not known:
        return [default] * len(xs)
    filled = np.interp(np.arange(len(xs)), known, [xs[i] for i in known])
    k = np.exp(-0.5 * (np.arange(-4, 5) / 1.5) ** 2)
    pad = np.pad(filled, 4, mode="edge")
    return list(np.convolve(pad, k / k.sum(), mode="valid"))


def framing_x(frames: list[np.ndarray], default: float = 0.5) -> float:
    """Horizontal centre (0..1) for a fixed 9:16 crop: the median face position, else the default."""
    return float(np.median(face_track(frames, default)))


def _crop_frame(frame: np.ndarray, region: tuple[int, int, int, int]) -> np.ndarray:
    x0, y0, x1, y1 = region
    return frame[y0:y1, x0:x1]


def _plan_segment(seg: dict) -> dict:
    """Measure the segment: framing and time-varying grade statistics (on the 9:16 region actually shown)."""
    src = seg.get("proxy") or seg["pic"]
    samples = _sample(src, seg["in"], seg["out"], STAT_STEP)
    if seg.get("hdr"):
        samples = [(t, hlg_to_sdr(f, seg.get("exposure", HDR_EXPOSURE))) for t, f in samples]
    track = [seg["x"]] * len(samples) if "x" in seg else face_track([f for _, f in samples])
    cx = float(np.median(track)) if track else 0.5
    stats, times, crops = [], [], []
    for (t, f), tx in zip(samples, track):
        h, w = f.shape[:2]
        cw = int(h * 9 / 16)
        x0 = int(np.clip(tx * w - cw / 2, 0, w - cw))
        crop = f[:, x0:x0 + cw]
        crops.append(crop)
        stats.append(sg.measure(crop))
        times.append(t)
    stats = sg.smooth(stats)
    um = [dg.anchor(c, None)[0] for c in crops]
    if len(um) > 2:
        k = np.exp(-0.5 * (np.arange(-6, 7) / 2.0) ** 2)
        um = list(np.convolve(np.pad(um, 6, mode="edge"), k / k.sum(), mode="valid"))
    mid = len(crops) // 2
    gain = float(np.median([sg.chroma_gain(c, s, seg.get("kind", "day"), seg.get("log", True))
                            for c, s in zip(crops[::2] or crops, stats[::2] or stats)])) if crops else 1.5
    return {"cx": cx, "track": track, "crops": crops, "stats": stats, "unclipped": um, "times": times, "gain": gain, "probe": crops[mid] if crops else None}


def _decode(seg: dict, plan: dict):
    """Yield full-quality RGB float frames of the 9:16 region, panning with the face inside a decoded band."""
    sw, sh = _probe(seg["pic"])
    cw = int(round(sh * 9 / 16 / 2)) * 2
    track = np.array(plan["track"]) * sw
    lo, hi = float(track.min() - cw / 2), float(track.max() + cw / 2)
    band_w = int(min(sw, max(cw, hi - lo)) // 2 * 2)
    bx = int(np.clip((lo + hi) / 2 - band_w / 2, 0, sw - band_w)) // 2 * 2
    out_w = int(round(band_w * H / sh / 2)) * 2
    dur = seg["out"] - seg["in"]
    matrix = ":in_color_matrix=bt2020" if seg.get("hdr") else ""
    cmd = [_ffmpeg(), "-loglevel", "error", "-ss", f"{seg['in']:.3f}", "-t", f"{dur:.3f}", "-i", seg["pic"],
           "-vf", f"crop={band_w}:{sh}:{bx}:0,scale={out_w}:{H}:flags=lanczos{matrix},fps={FPS}", "-pix_fmt", "rgb48le",
           "-f", "rawvideo", "-"]
    proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
    size = out_w * H * 3 * 2
    scale = H / sh
    for i in range(int(round(dur * FPS))):
        buf = proc.stdout.read(size)
        if len(buf) < size:
            break
        band = np.frombuffer(buf, np.uint16).reshape(H, out_w, 3)
        t = seg["in"] + i / FPS
        cx = float(np.interp(t, plan["times"], track)) if len(plan["times"]) > 1 else float(track[0])
        x0 = int(np.clip((cx - bx) * scale - W / 2, 0, out_w - W))
        yield band[:, x0:x0 + W].astype(np.float32) / 65535
    proc.stdout.close()
    proc.wait()


def _zoom(frame: np.ndarray, z: float) -> np.ndarray:
    if z <= 1.001:
        return frame
    h, w = frame.shape[:2]
    ch, cw = int(h / z), int(w / z)
    y0, x0 = (h - ch) // 2, (w - cw) // 2
    return cv2.resize(frame[y0:y0 + ch, x0:x0 + cw], (w, h), interpolation=cv2.INTER_CUBIC)


def _segment_audio(seg: dict, out: Path, bed_db: float = 0.0) -> None:
    src = seg.get("aud", seg["pic"])
    a0 = seg.get("aud_in", seg["in"])
    dur = seg["out"] - seg["in"]
    if seg.get("mute") or not _has_audio(src):
        subprocess.run([_ffmpeg(), "-loglevel", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo",
                        "-t", f"{dur:.3f}", str(out)], check=True)
        return
    gain = seg.get("gain_db", 0.0) + bed_db
    af = (f"volume={gain}dB,afade=t=in:d={AUDIO_FADE},afade=t=out:st={max(0, dur - AUDIO_FADE):.3f}:d={AUDIO_FADE}")
    subprocess.run([_ffmpeg(), "-loglevel", "error", "-y", "-ss", f"{a0:.3f}", "-t", f"{dur:.3f}", "-i", src,
                    "-vn", "-ac", "2", "-ar", "48000", "-af", af, str(out)], check=True)


def _has_audio(path: str) -> bool:
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=index",
                          "-of", "csv=p=0", path], capture_output=True, text=True).stdout
    return bool(out.strip())


def _captions(seg: dict, offset: float) -> list[Caption]:
    """Caption times are in the sound clip's seconds; convert to short-local time."""
    a0 = seg.get("aud_in", seg["in"])
    out = []
    for c in seg.get("captions", []):
        s, e, ar = c[0], c[1], c[2]
        out.append((Caption(offset + s - a0, offset + e - a0, ar), c[3] if len(c) > 3 else ""))
    return out


def _look_lut(plans: list[dict], segs: list[dict], look: dict) -> np.ndarray:
    """One look LUT for the whole reel, from the reel's own balanced (primary-graded) statistics."""
    px = []
    for plan, seg in zip(plans, segs):
        for crop, st in zip(plan["crops"][::2], plan["stats"][::2]):
            g = sg.grade(crop, st, seg.get("kind", "day"), plan["gain"], seg.get("log", True))
            px.append(g[::4, ::4].reshape(-1, 3))
    return lk.build_look_lut(np.concatenate(px), look)


def render_short(spec_path: Path, project: Path) -> Path:
    spec = json.loads(Path(spec_path).read_text(encoding="utf-8"))
    out = project / spec["out"]
    out.parent.mkdir(parents=True, exist_ok=True)
    tmp = Path(tempfile.mkdtemp(prefix="tfd_short_"))
    video = tmp / "video.mp4"
    segs = spec["segments"]
    plans = [_plan_segment(seg) for seg in segs]
    base = dg.Base(dg.load_cube(project / spec["base_lut"])) if spec.get("base_lut") else None
    look = lk.load_look(LOOKS_DIR / f"{spec['look']}.json") if spec.get("look") and base is None else None
    lut = _look_lut(plans, segs, look) if look else None
    style = spec.get("caption_style", "pop")
    enc = subprocess.Popen([_ffmpeg(), "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24",
                            "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium",
                            "-crf", "15", "-pix_fmt", "yuv420p", str(video)], stdin=subprocess.PIPE)
    hook = spec.get("hook") or {}
    hook_layer = None
    if hook.get("text"):
        hook_layer = (hook_box_layer(hook["text"], W, H, hook.get("emoji", "")) if hook.get("box")
                      else title_layer(hook["text"], W, H))
    rng = np.random.default_rng(7)
    cap_cache: dict = {}
    reel_caps = [(Caption(c[0], c[1], c[2]), c[3] if len(c) > 3 else "") for c in spec.get("captions", [])]
    tov = spec.get("title_overlay") or {}
    title_ov = bilingual_layer(tov.get("ar", ""), tov.get("en", ""), W, H, style, y=tov.get("y", 0.17)) if tov else None
    cta = spec.get("cta") or {}
    cta_layer = bilingual_layer(cta.get("ar", ""), cta.get("en", ""), W, H, style, y=cta.get("y", 0.80)) if cta else None
    bed_db = spec.get("bed_db", 0.0) if spec.get("voiceover") else 0.0
    t_local, wavs, report = 0.0, [], []
    for k, (seg, plan) in enumerate(zip(segs, plans)):
        kind, log = seg.get("kind", "day"), seg.get("log", True)
        caps = _captions(seg, t_local) + reel_caps
        z0, z1 = seg.get("zoom", [1.0, 1.0])
        dur = seg["out"] - seg["in"]
        for i, frame in enumerate(_decode(seg, plan)):
            ts = seg["in"] + i / FPS
            st = sg.interpolate(plan["stats"], plan["times"], ts)
            if seg.get("hdr") or seg.get("sdr"):
                # phone / already-Rec.709 footage: no log decode, just the reel's finishing look
                sdr = hlg_to_sdr(frame, seg.get("exposure", HDR_EXPOSURE)) if seg.get("hdr") else frame
                img = _zoom(dg.finish(sdr, rng), z0 + (z1 - z0) * (i / max(1, dur * FPS - 1)))
            elif base is not None and log:
                um = float(np.interp(ts, plan["times"], plan["unclipped"])) if len(plan["times"]) > 1 else plan["unclipped"][0]
                a_log, target = (st.face, dg.FACE_TARGET) if st.face is not None else (um, dg.SCENE_TARGET)
                img = dg.grade(frame, base, a_log, target, st.clipped, st.cast, rng)
                img = _zoom(img, z0 + (z1 - z0) * (i / max(1, dur * FPS - 1)))
            else:
                img = sg.grade(frame, st, kind, plan["gain"], log, warm_highs=0.0 if look else 2.0,
                               cool_shadows=0.0 if look else 1.0)
                if lut is not None:
                    img = lk.apply_lut(img, lut)
                img = _zoom(img, z0 + (z1 - z0) * (i / max(1, dur * FPS - 1)))
                img = lk.finish(img, look, rng) if look else np.clip(
                    img + rng.normal(0, 0.006, img.shape[:2])[..., None].astype(np.float32), 0, 1)
            now = t_local + i / FPS
            if hook_layer is not None and now < hook.get("until", 3.0):
                img = composite(img, hook_layer)
            if title_ov is not None and now < tov.get("until", 9.0):
                img = composite(img, title_ov)
            if cta_layer is not None and cta.get("start", 1e9) <= now < cta.get("end", 1e9):
                img = composite(img, cta_layer)
            cur = next(((c, en) for c, en in caps if c.start <= now < c.end), None)
            if cur is not None:
                c, en = cur
                if style in ("joe", "omar"):
                    key = (c.text, en, style)
                    if key not in cap_cache:
                        cap_cache[key] = bilingual_layer(c.text, en, W, H, style)
                    img = composite(img, cap_cache[key])
                else:
                    img = composite(img, caption_layer(c, now, W, H))
            enc.stdin.write((img * 255 + 0.5).astype(np.uint8).tobytes())
        wav = tmp / f"a{k:02d}.wav"
        _segment_audio(seg, wav, 0.0 if seg.get("natural") else bed_db)   # natural: on-camera speech stays up
        wavs.append(wav)
        report.append({"segment": k, "framing_x": round(plan["cx"], 3), "chroma_gain": round(plan["gain"], 2),
                       "face_anchor": [None if s.face is None else round(s.face, 3) for s in plan["stats"]][:6]})
        t_local += dur
    end = spec.get("end_card")
    if end:
        # hold the last frame darkened under the end text
        last = (img * 0.35).astype(np.float32)
        layer = hook_box_layer(end["text"], W, H, end.get("emoji", "")) if hook.get("box") else title_layer(end["text"], W, H)
        for _ in range(int(end.get("seconds", 2.5) * FPS)):
            enc.stdin.write((composite(last, layer) * 255 + 0.5).astype(np.uint8).tobytes())
        silence = tmp / "end.wav"
        subprocess.run([_ffmpeg(), "-loglevel", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo",
                        "-t", f"{end.get('seconds', 2.5):.3f}", str(silence)], check=True)
        wavs.append(silence)
    enc.stdin.close()
    if enc.wait() != 0:
        raise RuntimeError("video encode failed")
    lst = tmp / "a.txt"
    lst.write_text("".join(f"file '{w}'\n" for w in wavs))
    audio = tmp / "audio.wav"
    vo = spec.get("voiceover")
    if vo:
        # natural sound as a low bed under the voice-over, then one loudness pass on the mix
        subprocess.run([_ffmpeg(), "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst),
                        "-i", str(project / vo["file"]), "-filter_complex",
                        f"[1:a]adelay={int(vo.get('start', 0.0) * 1000)}:all=1,volume={vo.get('gain_db', 0.0)}dB[v];"
                        "[0:a][v]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=9",
                        "-ar", "48000", str(audio)], check=True)
    else:
        subprocess.run([_ffmpeg(), "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst),
                        "-af", "loudnorm=I=-14:TP=-1.5:LRA=9", "-ar", "48000", str(audio)], check=True)
    subprocess.run([_ffmpeg(), "-loglevel", "error", "-y", "-i", str(video), "-i", str(audio), "-c:v", "copy",
                    "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", str(out)], check=True)
    (out.with_suffix(".grade.json")).write_text(json.dumps(report, indent=1))
    shutil.rmtree(tmp, ignore_errors=True)
    return out
