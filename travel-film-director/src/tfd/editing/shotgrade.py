"""Per-shot adaptive primary grade: every shot is measured and gets its own correction, the way a colourist
balances shot by shot before any look. Replaces "one LUT for everything".

Measured per shot (and over time inside a shot, so a selfie that swings from face to sky stays exposed right):
- black point and sensor clip point of the log signal,
- exposure anchor: the face when one is visible (skin is what viewers judge), else the scene median,
- how much of the frame is clipped in camera (blown midday footage gets a softer, airier roll-off, not crunch),
- colour cast from the low-saturation mid-tones (grey world on near-neutral pixels only, applied partially).
The tone curve is monotone (PCHIP) from those points to display targets per scene kind; colour is restored in
Lab toward a natural chroma target with a roll-off into white so blown skies stay clean.
"""
from __future__ import annotations

from dataclasses import dataclass, replace

import cv2
import numpy as np
from scipy.interpolate import PchipInterpolator

LUMA = np.array([0.2126, 0.7152, 0.0722], np.float32)
KIND_TARGET = {"day": 0.47, "interior": 0.45, "dawn": 0.36, "night": 0.30}
CHROMA_TARGET = {"day": 21.0, "interior": 19.0, "dawn": 15.0, "night": 13.0}
CHROMA_GAIN = (1.0, 2.3)
CAST_STRENGTH = 0.7
_CASCADE = None


@dataclass(frozen=True)
class ShotStats:
    black: float
    median: float
    clip: float
    clipped: float          # fraction of pixels at the clip point
    face: float | None      # median log luma of the main face
    cast: tuple[float, float, float]


def _cascade():
    global _CASCADE
    if _CASCADE is None:
        _CASCADE = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
    return _CASCADE


def find_face(rgb: np.ndarray) -> tuple[int, int, int, int] | None:
    """Largest face (x, y, w, h) in an RGB float image, contrast-stretched first because log footage is flat."""
    y = rgb @ LUMA
    g = np.clip((y - y.min()) / (np.ptp(y) + 1e-6) * 255, 0, 255).astype(np.uint8)
    faces = _cascade().detectMultiScale(g, 1.1, 5, minSize=(max(24, g.shape[1] // 14),) * 2)
    return tuple(max(faces, key=lambda r: r[2] * r[3])) if len(faces) else None


def measure(rgb: np.ndarray) -> ShotStats:
    """Statistics of one log-encoded RGB frame (float 0..1)."""
    y = rgb @ LUMA
    clip = float(np.percentile(y, 99.9))
    face = find_face(rgb)
    face_l = None
    if face is not None:
        x, fy, w, h = face
        face_l = float(np.median(y[fy + h // 4: fy + 3 * h // 4, x + w // 4: x + 3 * w // 4]))
    px = rgb.reshape(-1, 3)
    yl = px @ LUMA
    m = (yl > np.percentile(yl, 20)) & (yl < min(clip - 0.01, float(np.percentile(yl, 85))))
    sel = px[m] if m.sum() > 500 else px
    spread = sel.max(1) - sel.min(1)
    sel = sel[spread <= np.percentile(spread, 50)]
    cast = sel.mean(0) - sel.mean()
    return ShotStats(float(np.percentile(y, 0.5)), float(np.median(y)), clip, float((y > clip - 0.004).mean()),
                     face_l, tuple(float(c) for c in cast))


def smooth(stats: list[ShotStats], sigma: float = 2.0) -> list[ShotStats]:
    """Temporal smoothing of per-sample stats (no flicker). Face exposure is used only when faces are found in most
    samples around a moment; otherwise the median is the anchor throughout."""
    if len(stats) < 2:
        return stats
    n = len(stats)
    k = np.exp(-0.5 * (np.arange(-3 * sigma, 3 * sigma + 1) / sigma) ** 2)

    def filt(v: np.ndarray) -> np.ndarray:
        pad = np.pad(v, len(k) // 2, mode="edge")
        return np.convolve(pad, k / k.sum(), mode="valid")[:n]

    cols = {f: filt(np.array([getattr(s, f) for s in stats])) for f in ("black", "median", "clip", "clipped")}
    has = np.array([s.face is not None for s in stats], float)
    face_v = np.array([s.face if s.face is not None else s.median for s in stats])
    share, face_s = filt(has), filt(face_v)
    cast = np.stack([filt(np.array([s.cast[i] for s in stats])) for i in range(3)], 1)
    return [ShotStats(cols["black"][i], cols["median"][i], cols["clip"][i], cols["clipped"][i],
                      float(face_s[i]) if share[i] >= 0.5 else None, tuple(cast[i])) for i in range(n)]


def interpolate(stats: list[ShotStats], times: list[float], t: float) -> ShotStats:
    if len(stats) == 1 or t <= times[0]:
        return stats[0]
    if t >= times[-1]:
        return stats[-1]
    j = int(np.searchsorted(times, t))
    a, b = stats[j - 1], stats[j]
    w = (t - times[j - 1]) / (times[j] - times[j - 1])
    mix = lambda p, q: p + (q - p) * w  # noqa: E731
    face = mix(a.face, b.face) if a.face is not None and b.face is not None else (a.face if w < 0.5 else b.face)
    return replace(a, black=mix(a.black, b.black), median=mix(a.median, b.median), clip=mix(a.clip, b.clip),
                   clipped=mix(a.clipped, b.clipped), face=face,
                   cast=tuple(mix(p, q) for p, q in zip(a.cast, b.cast)))


def tone_curve(st: ShotStats, kind: str = "day") -> PchipInterpolator:
    """Monotone log->display curve from this shot's own black, anchor and clip points."""
    b, c = st.black, st.clip
    anchor = st.face if st.face is not None else st.median
    anchor = min(max(anchor, b + 0.05), c - 0.03)
    target = KIND_TARGET[kind] - (0.03 if st.face is None else 0.0)
    blown = st.clipped > 0.05
    if blown:  # overexposed in camera: soft and airy, not crunchy
        target -= 0.03
    hi = 0.90 if blown else 0.95
    blk = 0.045 if blown else 0.03
    xs = np.array([0.0, b, b + (anchor - b) * 0.45, anchor, anchor + (c - anchor) * 0.55, c, 1.0])
    ys = [0.0, blk, blk + (target - blk) * 0.42, target, target + (hi - target) * 0.72, hi, hi]
    xs = np.maximum.accumulate(xs + np.arange(7) * 1e-4)
    return PchipInterpolator(xs, ys)


def _toned(rgb: np.ndarray, st: ShotStats, kind: str, log: bool = True) -> np.ndarray:
    x = rgb - np.array(st.cast, np.float32) * CAST_STRENGTH
    y = x @ LUMA
    yo = tone_curve(st, kind)(np.clip(y, 0, 1)).astype(np.float32)
    # log stores colour compressed: expand it with the contrast; Rec.709 colour keeps its scale
    return np.clip(yo[..., None] + (x - y[..., None]) * (1.6 if log else 1.0), 0, 1)


def chroma_gain(rgb: np.ndarray, st: ShotStats, kind: str = "day", log: bool = True) -> float:
    """Saturation needed to bring this shot's colour to a natural level (bounded)."""
    lab = cv2.cvtColor(_toned(rgb, st, kind, log).astype(np.float32), cv2.COLOR_RGB2LAB)
    L, a, b = lab[..., 0], lab[..., 1], lab[..., 2]
    m = (L > 15) & (L < 88)
    cur = float(np.hypot(a[m], b[m]).mean()) if m.sum() > 100 else 10.0
    return float(np.clip(CHROMA_TARGET[kind] / max(cur, 1e-3), *CHROMA_GAIN))


def grade(rgb: np.ndarray, st: ShotStats, kind: str = "day", gain: float = 1.5, log: bool = True,
          warm_highs: float = 2.0, cool_shadows: float = 1.0) -> np.ndarray:
    """Grade one log RGB frame (float 0..1) to display RGB. A light look: warm highlights, slightly cool shadows."""
    lab = cv2.cvtColor(_toned(rgb, st, kind, log).astype(np.float32), cv2.COLOR_RGB2LAB)
    L, a, b = lab[..., 0], lab[..., 1], lab[..., 2]
    roll = np.clip((97 - L) / 20, 0, 1)
    k = 1 + (gain - 1) * roll
    hi_w = np.clip((L - 50) / 40, 0, 1) * roll
    lo_w = np.clip((40 - L) / 35, 0, 1)
    out = np.stack([L, a * k, b * k + warm_highs * hi_w - cool_shadows * lo_w], -1)
    return np.clip(cv2.cvtColor(out.astype(np.float32), cv2.COLOR_LAB2RGB), 0, 1)
