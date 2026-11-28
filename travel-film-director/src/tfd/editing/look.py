"""Creative look on top of the per-shot primary: one measured reference look for the whole reel (so every shot,
already balanced by shotgrade, sits in the same world), plus the film finishing the references have:
halation on highlights, a soft vignette and fine grain.

The look is a Lab statistics match (match.py) from the reel's own balanced statistics to a reference's, baked to a
3D LUT and applied by trilinear interpolation.
"""
from __future__ import annotations

import json
from pathlib import Path

import cv2
import numpy as np

from .match import lab_stats, match_lut_fn

LUT_SIZE = 33


def load_look(path: Path) -> dict:
    return json.loads(Path(path).read_text())


def bake(fn, size: int = LUT_SIZE) -> np.ndarray:
    """Evaluate an RGB->RGB function on a size^3 grid; returns lut[r, g, b] -> rgb."""
    g = np.linspace(0, 1, size, dtype=np.float32)
    r, gg, b = np.meshgrid(g, g, g, indexing="ij")
    return fn(np.stack([r, gg, b], -1).reshape(-1, 3)).reshape(size, size, size, 3).astype(np.float32)


def apply_lut(img: np.ndarray, lut: np.ndarray) -> np.ndarray:
    """Trilinear 3D LUT lookup for an RGB float image (H, W, 3)."""
    n = lut.shape[0] - 1
    x = np.clip(img, 0, 1) * n
    i0 = np.minimum(x.astype(np.int32), n - 1)
    f = x - i0
    r0, g0, b0 = i0[..., 0], i0[..., 1], i0[..., 2]
    fr, fg, fb = f[..., 0:1], f[..., 1:2], f[..., 2:3]
    out = 0
    for dr, wr in ((0, 1 - fr), (1, fr)):
        for dg, wg in ((0, 1 - fg), (1, fg)):
            for db, wb in ((0, 1 - fb), (1, fb)):
                out = out + lut[r0 + dr, g0 + dg, b0 + db] * (wr * wg * wb)
    return out


def build_look_lut(balanced_px: np.ndarray, look: dict) -> np.ndarray:
    """LUT taking this reel's balanced pixels (n, 3) to the reference look."""
    fn = match_lut_fn(lab_stats(balanced_px), look["ref"], strength=look.get("strength", 0.85),
                      tint=look.get("tint", 0.7))
    return bake(fn)


def finish(img: np.ndarray, look: dict, rng: np.random.Generator) -> np.ndarray:
    """Halation (warm glow bleeding from highlights), vignette and luma grain."""
    h, w = img.shape[:2]
    amt = look.get("halation", 0.0)
    if amt:
        y = img @ np.array([0.2126, 0.7152, 0.0722], np.float32)
        hi = np.clip((y - 0.72) / 0.25, 0, 1)
        small = cv2.resize(hi, (w // 8, h // 8), interpolation=cv2.INTER_AREA)
        glow = cv2.resize(cv2.GaussianBlur(small, (0, 0), 3.0), (w, h), interpolation=cv2.INTER_LINEAR)
        img = img + amt * glow[..., None] * np.array([1.0, 0.55, 0.30], np.float32)
    v = look.get("vignette", 0.0)
    if v:
        yy, xx = np.ogrid[-1:1:h * 1j, -1:1:w * 1j]
        img = img * (1 - v * np.clip((xx ** 2 * 0.8 + yy ** 2 * 0.6) - 0.15, 0, 1))[..., None].astype(np.float32)
    g = look.get("grain", 0.0)
    if g:
        img = img + rng.normal(0, g, (h, w))[..., None].astype(np.float32)
    return np.clip(img, 0, 1)
