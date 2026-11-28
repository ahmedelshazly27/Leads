"""Vertical-video text: short caption groups (2-4 words) in heavy Arabic type with the spoken word highlighted,
and a hook title in a white rounded box at the top, the grammar of viral Arabic travel shorts.
All drawn with Pillow (raqm shaping) as RGBA layers composited in numpy, so FFmpeg needs no drawtext/libass.
"""
from __future__ import annotations

from dataclasses import dataclass

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ARABIC_FONT = "/System/Library/Fonts/SFArabic.ttf"
WHITE, YELLOW, BLACK = (255, 255, 255, 255), (255, 214, 0, 255), (0, 0, 0, 255)
CAP_SIZE, CAP_Y = 0.052, 0.70        # fraction of frame height; caption centre line
TITLE_SIZE, TITLE_Y = 0.040, 0.12
STROKE = 0.16                        # stroke width as a fraction of font size


@dataclass(frozen=True)
class Caption:
    start: float  # seconds, short-local
    end: float
    text: str


def _font(size: int, weight: str = "Black") -> ImageFont.FreeTypeFont:
    f = ImageFont.truetype(ARABIC_FONT, size)
    try:
        f.set_variation_by_name(weight)
    except (OSError, ValueError):
        pass
    return f


def word_times(cap: Caption) -> list[tuple[float, float]]:
    """Even-by-length timing for each word of a caption (highlight follows the speech)."""
    words = cap.text.split()
    total = sum(len(w) for w in words) or 1
    t, out = cap.start, []
    for w in words:
        d = (cap.end - cap.start) * len(w) / total
        out.append((t, t + d))
        t += d
    return out


def caption_layer(cap: Caption, t: float, width: int, height: int) -> Image.Image:
    """Caption at time t: words laid right-to-left, the current word in yellow, all with a heavy black stroke."""
    img = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    size = int(height * CAP_SIZE)
    f = _font(size)
    words = cap.text.split()
    while size > 20 and sum(d.textlength(w, font=f, direction="rtl") for w in words) + size * 0.3 * len(words) > width * 0.86:
        size -= 4
        f = _font(size)
    gap = size * 0.28
    widths = [d.textlength(w, font=f, direction="rtl") for w in words]
    total = sum(widths) + gap * (len(words) - 1)
    x = (width + total) / 2
    y = height * CAP_Y - size * 0.6
    active = next((i for i, (a, b) in enumerate(word_times(cap)) if a <= t < b), len(words) - 1)
    for i, (w, ww) in enumerate(zip(words, widths)):
        x -= ww
        d.text((x, y), w, font=f, fill=YELLOW if i == active else WHITE, direction="rtl",
               stroke_width=int(size * STROKE), stroke_fill=BLACK)
        x -= gap
    return img


def title_layer(text: str, width: int, height: int) -> Image.Image:
    """Hook title: black heavy type in a white rounded box near the top (one or two lines)."""
    img = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    size = int(height * TITLE_SIZE)
    f = _font(size)
    lines = text.split("\n")
    while size > 20 and max(d.textlength(ln, font=f, direction="rtl") for ln in lines) > width * 0.82:
        size -= 2
        f = _font(size)
    pad, lh = size * 0.45, size * 1.45
    tw = max(d.textlength(ln, font=f, direction="rtl") for ln in lines)
    box_w, box_h = tw + 2 * pad, lh * len(lines) + pad
    x0, y0 = (width - box_w) / 2, height * TITLE_Y
    d.rounded_rectangle((x0, y0, x0 + box_w, y0 + box_h), radius=size * 0.35, fill=WHITE)
    for k, ln in enumerate(lines):
        lw = d.textlength(ln, font=f, direction="rtl")
        d.text(((width - lw) / 2, y0 + pad * 0.5 + k * lh), ln, font=f, fill=BLACK, direction="rtl")
    return img


def composite(frame: np.ndarray, layer: Image.Image) -> np.ndarray:
    """Alpha-composite an RGBA layer over a float RGB frame (0..1)."""
    arr = np.asarray(layer, np.float32) / 255.0
    a = arr[..., 3:4]
    return frame * (1 - a) + arr[..., :3] * a
