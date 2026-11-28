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


# ---- bilingual subtitles (main reels) and hook box (trial reels), measured from the references -------------------
HELV_NEUE, HELV = "/System/Library/Fonts/HelveticaNeue.ttc", "/System/Library/Fonts/Helvetica.ttc"
EMOJI_FONT = "/System/Library/Fonts/Apple Color Emoji.ttc"
CREAM = (250, 228, 161, 255)            # Joe Hattab's subtitle colour, sampled from his reel

STYLES = {
    # Joe Hattab: English on top (Helvetica Neue Bold), Arabic below (SF Arabic Bold), cream, soft shadow
    "joe": {"order": ("en", "ar"), "en": (HELV_NEUE, 1, None), "ar": (ARABIC_FONT, 0, "Bold"), "fill": CREAM,
            "size": 0.023, "y": 0.745, "gap": 0.36},
    # Omar Farooq: Arabic on top (SF Arabic Semibold), English below (Helvetica), warm white, soft shadow
    "omar": {"order": ("ar", "en"), "en": (HELV, 0, None), "ar": (ARABIC_FONT, 0, "Semibold"),
             "fill": (255, 246, 226, 255), "size": 0.022, "y": 0.735, "gap": 0.34},
}


def _sfont(spec: tuple, size: int) -> ImageFont.FreeTypeFont:
    path, index, var = spec
    f = ImageFont.truetype(path, size, index=index)
    if var:
        try:
            f.set_variation_by_name(var)
        except (OSError, ValueError):
            pass
    return f


def _soft_shadow(img: Image.Image, draw_fn, radius: float, alpha: int, dy: int) -> Image.Image:
    from PIL import ImageFilter
    sh = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw_fn(ImageDraw.Draw(sh), (0, 0, 0, alpha), dy)
    return Image.alpha_composite(img, sh.filter(ImageFilter.GaussianBlur(radius)))


def bilingual_layer(ar: str, en: str, width: int, height: int, style: str = "joe", y: float | None = None) -> Image.Image:
    """Two-line subtitle (Arabic + English) in the reference creator's own type, colour, order and position."""
    st = STYLES[style]
    img = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    probe = ImageDraw.Draw(img)
    size = int(height * st["size"])
    lines = [(t, st[k], "rtl" if k == "ar" else None) for k, t in ((k, ar if k == "ar" else en) for k in st["order"]) if t]

    def fit(text, spec, direction):
        s = int(size * (1.12 if direction else 1.0))   # Arabic reads smaller at the same point size
        f = _sfont(spec, s)
        while s > 16 and probe.textlength(text, font=f, direction=direction) > width * 0.86:
            s -= 2
            f = _sfont(spec, s)
        return f

    fonts = [fit(t, spec, d) for t, spec, d in lines]
    y = height * (st["y"] if y is None else y)
    placed = []
    for (t, _, d), f in zip(lines, fonts):
        w = probe.textlength(t, font=f, direction=d)
        placed.append(((width - w) / 2, y, t, f, d))
        y += f.size * (1 + st["gap"])

    def draw(dd, fill, dy):
        for x, yy, t, f, d in placed:
            dd.text((x, yy + dy), t, font=f, fill=fill, direction=d)

    img = _soft_shadow(img, draw, radius=size * 0.18, alpha=240, dy=max(1, size // 18))
    img = _soft_shadow(img, draw, radius=size * 0.55, alpha=170, dy=0)
    img = _soft_shadow(img, draw, radius=size * 1.4, alpha=120, dy=0)   # wide soft dim: readable over bright sky
    draw(ImageDraw.Draw(img), st["fill"], 0)
    return img


def _emoji(char: str, px: int) -> Image.Image:
    f = ImageFont.truetype(EMOJI_FONT, 160)          # bitmap emoji only exist at fixed sizes
    tile = Image.new("RGBA", (200, 200), (0, 0, 0, 0))
    ImageDraw.Draw(tile).text((10, 10), char, font=f, embedded_color=True)
    bbox = tile.getbbox() or (0, 0, 200, 200)
    tile = tile.crop(bbox)
    return tile.resize((int(px * tile.width / tile.height), px), Image.LANCZOS)


def hook_box_layer(text: str, width: int, height: int, emoji: str = "") -> Image.Image:
    """Trial-reel hook: white bold Arabic on a black rounded box near the top (Ahmed El Badawy's grammar), set in the
    same SF Arabic as the subtitles so both production sets look like one brand. Emoji sits at the line end."""
    img = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    size = int(height * 0.030)
    f = _sfont((ARABIC_FONT, 0, "Bold"), size)
    em = _emoji(emoji, int(size * 1.05)) if emoji else None
    extra = (em.width + size * 0.25) if em else 0
    while size > 18 and d.textlength(text, font=f, direction="rtl") + extra > width * 0.80:
        size -= 2
        f = _sfont((ARABIC_FONT, 0, "Bold"), size)
        em = _emoji(emoji, int(size * 1.05)) if emoji else None
        extra = (em.width + size * 0.25) if em else 0
    tw = d.textlength(text, font=f, direction="rtl") + extra
    pad_x, pad_y = size * 0.55, size * 0.42
    box_w, box_h = tw + 2 * pad_x, size * 1.25 + 2 * pad_y
    x0, y0 = (width - box_w) / 2, height * 0.165
    d.rounded_rectangle((x0, y0, x0 + box_w, y0 + box_h), radius=size * 0.32, fill=(0, 0, 0, 235))
    tx = x0 + pad_x + extra
    ty = y0 + pad_y - size * 0.12
    d.text((tx, ty), text, font=f, fill=(255, 255, 255, 255), direction="rtl")
    if em:
        img.alpha_composite(em, (int(x0 + pad_x), int(y0 + (box_h - em.height) / 2)))
    return img
