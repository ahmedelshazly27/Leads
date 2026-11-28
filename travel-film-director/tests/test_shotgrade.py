import numpy as np

from tfd.editing import shotgrade as sg
from tfd.shorts.captions import Caption, caption_layer, composite, title_layer, word_times


def _log_frame(level: float, clip_frac: float = 0.0, seed: int = 0) -> np.ndarray:
    rng = np.random.default_rng(seed)
    y = np.clip(rng.normal(level, 0.08, (90, 160)), 0.2, 0.873)
    if clip_frac:
        y[: int(90 * clip_frac)] = 0.873
    return np.repeat(y[..., None], 3, -1).astype(np.float32) * np.array([1.02, 1.0, 0.97], np.float32)


def test_each_shot_gets_its_own_curve():
    dark, bright = sg.measure(_log_frame(0.40)), sg.measure(_log_frame(0.70))
    assert sg.tone_curve(dark)(dark.median) > sg.tone_curve(bright)(dark.median)
    # both land their own anchor near the same display target
    assert abs(sg.tone_curve(dark)(dark.median) - sg.tone_curve(bright)(bright.median)) < 0.02


def test_curve_is_monotone_and_bounded():
    st = sg.measure(_log_frame(0.6, clip_frac=0.3))
    xs = np.linspace(0, 1, 200)
    ys = sg.tone_curve(st)(xs)
    assert np.all(np.diff(ys) >= -1e-6) and ys.min() >= 0 and ys.max() <= 0.96


def test_blown_shot_gets_soft_highlights():
    st = sg.measure(_log_frame(0.7, clip_frac=0.4))
    assert st.clipped > 0.05
    assert sg.tone_curve(st)(st.clip) <= 0.90 + 1e-6


def test_cast_is_measured_and_reduced():
    frame = _log_frame(0.5)
    st = sg.measure(frame)
    assert st.cast[0] > 0 > st.cast[2]
    out = sg.grade(frame, st, gain=1.0, warm_highs=0, cool_shadows=0)
    m = out.reshape(-1, 3).mean(0)
    assert abs(m[0] - m[2]) < abs(frame.reshape(-1, 3).mean(0)[0] - frame.reshape(-1, 3).mean(0)[2])


def test_smoothing_keeps_length_and_interpolates():
    stats = sg.smooth([sg.measure(_log_frame(v, seed=i)) for i, v in enumerate([0.4, 0.5, 0.6, 0.7])])
    assert len(stats) == 4
    mid = sg.interpolate(stats, [0, 1, 2, 3], 1.5)
    assert stats[1].median <= mid.median <= stats[2].median


def test_caption_word_timing_and_highlight():
    cap = Caption(0.0, 2.0, "العربية عطلت بينا")
    times = word_times(cap)
    assert times[0][0] == 0.0 and abs(times[-1][1] - 2.0) < 1e-9
    a = np.asarray(caption_layer(cap, 0.1, 540, 960))
    b = np.asarray(caption_layer(cap, 1.9, 540, 960))
    yellow = lambda im: ((im[..., 0] > 200) & (im[..., 2] < 60) & (im[..., 3] > 200)).sum()  # noqa: E731
    assert yellow(a) > 0 and yellow(b) > 0 and not np.array_equal(a, b)


def test_title_and_composite():
    layer = title_layer("السواق بتاعنا\nمقاتل", 540, 960)
    frame = np.zeros((960, 540, 3), np.float32)
    out = composite(frame, layer)
    assert out.max() > 0.9 and out[900, 10].max() == 0


def test_dji_grade_tames_blown_shots(tmp_path):
    from tfd.editing import djigrade as dg
    n = 9
    g = np.linspace(0, 1, n, dtype=np.float32)
    r, gg, b = np.meshgrid(g, g, g, indexing="ij")
    ident = np.stack([r, gg, b], -1)
    cube = tmp_path / "id.cube"
    rows = ident.transpose(2, 1, 0, 3).reshape(-1, 3)   # red fastest, as .cube files store it
    cube.write_text(f"LUT_3D_SIZE {n}\n" + "".join(f"{v[0]} {v[1]} {v[2]}\n" for v in rows))
    lut = dg.load_cube(cube)
    assert np.allclose(lut[2, 5, 7], [g[2], g[5], g[7]])
    base = dg.Base(lut)
    blown = np.full((40, 40, 3), dg.CLIP, np.float32)
    blown[20:, :] = 0.70
    out = dg.premap(blown, base, 0.70, dg.SCENE_TARGET, 0.5, (0.0, 0.0, 0.0))
    # the clipped sky no longer reaches white, and the scene sits at the target level
    assert out[0, 0].mean() < 0.86 and abs(out[30, 30].mean() - dg.SCENE_TARGET) < 0.02
    assert dg.highlight_for(0.5) < dg.highlight_for(0.0)
