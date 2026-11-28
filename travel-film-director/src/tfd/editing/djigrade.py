"""Grade built on the camera maker's own conversion: DJI's official D-Log2 -> Rec.709 LUT for the Osmo Pocket 4P.

Per shot, in log BEFORE the LUT (where exposure and white balance are physically right):
- white balance: the measured cast of near-neutral mid-tones is removed (partially),
- exposure + contrast: the anchor (face, else the median of the UNCLIPPED picture: the sensor-clipped part says
  nothing about exposure) is mapped to the reference level, and the sensor clip point to a soft highlight. The more of
  the frame is clipped in camera, the lower that highlight sits, so blown midday shots read as bright haze instead of
  a glaring white screen. Gain applies to brightness only; colour is expanded with a gentler factor.
After the LUT: a light look (pivot contrast, warm highlights, slightly cool shadows, skin left alone, faint halation
and grain), the finishing seen in the user's references.

Measured on the user's footage (2026-11-28): the DJI LUT alone puts the midday clips at 94-98% pure white: they were
shot 3+ stops over (ISO 800 in sun, no ND). Levels after this grade: scene median ~0.32, faces ~0.44, highlights <= 0.93.
"""
from __future__ import annotations

from pathlib import Path

import cv2
import numpy as np

from .look import apply_lut

LUMA = np.array([0.2126, 0.7152, 0.0722], np.float32)
CLIP = 0.873              # D-Log2 sensor clip code value
FACE_TARGET, SCENE_TARGET = 0.42, 0.27
GAIN_RANGE = (0.8, 3.0)
CHROMA_GAIN_MAX = 1.3
WB_STRENGTH = 0.8


def load_cube(path: Path) -> np.ndarray:
    """Read a .cube 3D LUT into lut[r, g, b] -> rgb (file order has red fastest)."""
    size, rows = None, []
    for line in Path(path).read_text().splitlines():
        s = line.strip()
        if s.startswith("LUT_3D_SIZE"):
            size = int(s.split()[1])
        elif s and (s[0].isdigit() or s[0] in "-."):
            rows.append([float(v) for v in s.split()[:3]])
    if size is None or len(rows) != size ** 3:
        raise ValueError(f"not a 3D cube LUT: {path}")
    return np.array(rows, np.float32).reshape(size, size, size, 3).transpose(2, 1, 0, 3).copy()


class Base:
    """The DJI LUT plus its neutral axis (display value for each log code), used to place exposure."""

    def __init__(self, lut: np.ndarray):
        self.lut = lut
        n = lut.shape[0]
        self.x = np.linspace(0, 1, n)
        self.y = np.maximum.accumulate(np.array([lut[i, i, i].mean() for i in range(n)]) + np.arange(n) * 1e-6)

    def log_for(self, display: float) -> float:
        return float(np.interp(display, self.y, self.x))


def anchor(rgb: np.ndarray, face_log: float | None) -> tuple[float, float]:
    """(log anchor, display target): the face if found, else the median of the unclipped picture."""
    if face_log is not None:
        return face_log, FACE_TARGET
    y = rgb @ LUMA
    m = y < CLIP - 0.03
    return (float(np.median(y[m])) if m.mean() > 0.05 else float(np.median(y))), SCENE_TARGET


def highlight_for(clipped: float) -> float:
    """Where the sensor clip lands: near white for well-exposed shots, a little lower for blown midday shots.
    (A lower ceiling, tried first, flattened blown skies into a milky beige veil; the user rejected it.)"""
    if clipped <= 0.05:
        return 0.90
    return float(np.clip(0.88 - 0.06 * clipped, 0.82, 0.88))


def premap(rgb: np.ndarray, base: Base, a_log: float, target: float, clipped: float,
           cast: tuple[float, float, float]) -> np.ndarray:
    """Log-domain white balance, exposure and contrast for one frame."""
    ta, th = base.log_for(target), base.log_for(highlight_for(clipped))
    g = float(np.clip((th - ta) / max(CLIP - a_log, 0.02), *GAIN_RANGE))
    x = rgb - np.array(cast, np.float32) * WB_STRENGTH
    y = x @ LUMA
    chroma = (x - y[..., None]) * min(g, CHROMA_GAIN_MAX)
    return np.clip(ta + (y - a_log)[..., None] * g + chroma, 0, 1)


def finish(rgb: np.ndarray, rng: np.random.Generator | None = None, contrast: float = 1.28, sat: float = 1.22,
           hi: tuple[float, float] = (2.0, 9.0), sh: tuple[float, float] = (-4.0, -6.0), toe: float = 0.03,
           sky_grad: float = 0.20, halation: float = 0.025, grain: float = 0.0035) -> np.ndarray:
    """Look after the DJI LUT, from the user's desert reference reel: firm contrast with dense blacks (toe), richer
    colour away from skin, warm highlights, teal shadows, and a graduated density on bright sky at the top of frame
    (like an ND grad) so skies keep depth instead of reading as a flat veil."""
    lab = cv2.cvtColor(rgb.astype(np.float32), cv2.COLOR_RGB2LAB)
    L, a, b = np.clip(lab[..., 0] / 100, 0, 1), lab[..., 1], lab[..., 2]
    h, w = L.shape
    if sky_grad:
        ramp = np.clip(1 - np.linspace(0, 1, h, dtype=np.float32) / 0.5, 0, 1)[:, None] ** 1.5
        L = L * (1 - sky_grad * ramp * np.clip((L - 0.6) / 0.3, 0, 1))
    p = 0.38
    L2 = np.where(L < p, p * (np.maximum(L, 1e-4) / p) ** contrast, 1 - (1 - p) * ((1 - L) / (1 - p)) ** contrast)
    L2 = np.clip((L2 - toe) / (1 - toe), 0, 1)
    hue = np.degrees(np.arctan2(b, a))
    skin = cv2.GaussianBlur(((hue > 20) & (hue < 75) & (np.hypot(a, b) < 45)).astype(np.float32), (0, 0), 3)
    k = sat * (1 - skin) + 1.06 * skin
    wh = np.clip((L2 - 0.6) / 0.3, 0, 1)
    ws = np.clip((0.35 - L2) / 0.3, 0, 1)
    out = cv2.cvtColor(np.stack([L2 * 100, a * k + hi[0] * wh + sh[0] * ws, b * k + hi[1] * wh + sh[1] * ws], -1)
                       .astype(np.float32), cv2.COLOR_LAB2RGB)
    if halation:
        m = np.clip(((out @ LUMA) - 0.8) / 0.15, 0, 1)
        glow = cv2.resize(cv2.GaussianBlur(cv2.resize(m, (w // 8, h // 8)), (0, 0), 3), (w, h))
        out = out + halation * glow[..., None] * np.array([1.0, 0.5, 0.25], np.float32)
    if grain and rng is not None:
        out = out + rng.normal(0, grain, (h, w))[..., None].astype(np.float32)
    return np.clip(out, 0, 1)


def grade(rgb: np.ndarray, base: Base, a_log: float, target: float, clipped: float, cast, rng=None) -> np.ndarray:
    return finish(apply_lut(premap(rgb, base, a_log, target, clipped, cast), base.lut), rng)
