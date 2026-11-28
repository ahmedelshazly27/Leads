"""iPhone HDR (HLG, BT.2020) to SDR Rec.709 in numpy, for FFmpeg builds without zscale/tonemap.

HLG signal -> scene light (inverse OETF) -> display light (BT.2100 OOTF, system gamma 1.2) normalised so HLG
reference white (75% signal) is 1.0 -> BT.2020 to BT.709 primaries -> soft highlight roll-off up to the HLG peak
-> Rec.709 gamma. Midtones keep their place; only highlights above reference white are compressed.
"""
from __future__ import annotations

import numpy as np

_A, _B, _C = 0.17883277, 0.28466892, 0.55991073
_LUMA_2020 = np.array([0.2627, 0.6780, 0.0593], np.float32)
_M_2020_TO_709 = np.array([[1.6605, -0.5876, -0.0728],
                           [-0.1246, 1.1329, -0.0083],
                           [-0.0182, -0.1006, 1.1187]], np.float32)
_GAMMA = 1.2
_REF = 0.75                       # HLG reference white signal level


def _inv_oetf(e: np.ndarray) -> np.ndarray:
    e = np.clip(e, 0.0, 1.0)
    return np.where(e <= 0.5, e * e / 3.0, (np.exp((e - _C) / _A) + _B) / 12.0).astype(np.float32)


def _display(e: np.ndarray) -> np.ndarray:
    scene = _inv_oetf(e)
    y = np.maximum(scene @ _LUMA_2020, 1e-6)
    return scene * (y ** (_GAMMA - 1.0))[..., None]


_REF_LIN = float(_display(np.full((1, 1, 3), _REF, np.float32))[0, 0, 0])
_PEAK = float(_display(np.ones((1, 1, 3), np.float32))[0, 0, 0]) / _REF_LIN


def _rolloff(x: np.ndarray, knee: float = 0.8) -> np.ndarray:
    """Identity below the knee, then a smooth shoulder that maps the HLG peak to 1.0."""
    span_in, span_out = _PEAK - knee, 1.0 - knee
    t = np.clip((x - knee) / span_in, 0.0, None)
    shoulder = knee + span_out * (1 - np.exp(-3.0 * t)) / (1 - np.exp(-3.0))
    return np.where(x <= knee, x, np.minimum(shoulder, 1.0))


def _rec709_oetf(x: np.ndarray) -> np.ndarray:
    x = np.clip(x, 0.0, 1.0)
    return np.where(x < 0.018, 4.5 * x, 1.099 * np.power(x, 0.45) - 0.099).astype(np.float32)


def hlg_to_sdr(rgb: np.ndarray, exposure: float = 1.0) -> np.ndarray:
    """HLG BT.2020 RGB float (0..1, as decoded) -> SDR Rec.709 RGB float (0..1)."""
    lin = _display(rgb.astype(np.float32)) / _REF_LIN * exposure
    lin = np.clip(lin @ _M_2020_TO_709.T, 0.0, None)
    y = lin @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    y2 = _rolloff(y)
    lin = lin * (y2 / np.maximum(y, 1e-6))[..., None]
    return _rec709_oetf(np.minimum(lin, 1.0))
