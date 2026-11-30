#!/usr/bin/env python3
"""Generate animated demo GIFs for the README.

Runtime dependency: none.
Dev dependency: Pillow (python3 -m pip install pillow).
Run: python3 scripts/generate-assets.py
"""
from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "docs" / "assets"
OUT.mkdir(parents=True, exist_ok=True)

BG = "#0f172a"
SURFACE = "#111c30"
SURFACE_2 = "#152139"
LINE = "#233047"
TEXT = "#eaf2ff"
SOFT = "#cbd5e1"
MUTED = "#94a3b8"
FAINT = "#64748b"
CYAN = "#22d3ee"
EMERALD = "#34d399"
AMBER = "#fbbf24"
VIOLET = "#a78bfa"

FONT_DIR = Path("/usr/share/fonts/truetype/dejavu")


def get_font(size: int, bold: bool = False, mono: bool = False, serif: bool = False, italic: bool = False):
    if mono:
        name = "DejaVuSansMono-Bold.ttf" if bold else "DejaVuSansMono.ttf"
    elif serif:
        suffix = "BoldItalic" if bold and italic else "Bold" if bold else "Italic" if italic else ""
        name = f"DejaVuSerif{suffix}.ttf"
    else:
        suffix = "BoldOblique" if bold and italic else "Bold" if bold else "Oblique" if italic else ""
        name = f"DejaVuSans{suffix}.ttf"
    path = FONT_DIR / name
    if not path.exists():
        path = FONT_DIR / "DejaVuSans.ttf"
    return ImageFont.truetype(str(path), size)


def new_frame(w: int, h: int, scale: int = 2):
    img = Image.new("RGB", (w * scale, h * scale), BG)
    draw = ImageDraw.Draw(img)
    return img, draw, scale


def text(draw, xy, value, *, size=16, fill=TEXT, anchor=None, bold=False, mono=False, serif=False, italic=False):
    draw.text(
        xy,
        value,
        font=get_font(size, bold=bold, mono=mono, serif=serif, italic=italic),
        fill=fill,
        anchor=anchor,
    )


def hairline_grid(draw, w, h, step=32):
    for x in range(0, w, step):
        draw.line((x, 0, x, h), fill="#12203a", width=1)
    for y in range(0, h, step):
        draw.line((0, y, w, y), fill="#12203a", width=1)


def save_gif(frames, name: str, duration: int):
    path = OUT / name
    reduced = [f.convert("P", palette=Image.Palette.ADAPTIVE, colors=128) for f in frames]
    reduced[0].save(
        path,
        save_all=True,
        append_images=reduced[1:],
        duration=duration,
        loop=0,
        optimize=True,
        disposal=2,
    )
    print(f"✓ {path.relative_to(ROOT)}  {path.stat().st_size // 1024} KB  {len(frames)} frames")


def hero_gif():
    W, H = 960, 280
    frames = []
    total = 40
    for i in range(total):
        img, draw, s = new_frame(W, H)
        d = lambda box: tuple(v * s for v in box)
        hairline_grid(draw, W * s, H * s, 40 * s)

        draw.rectangle(d((0, 0, W, 3)), fill=CYAN)
        text(draw, d((34, 24)), "RITU / EDITION 01", size=13 * s, fill=CYAN, mono=True)
        text(draw, d((34, 46)), "DASHBOARD KALISTENIK · 7 HARI", size=13 * s, fill=MUTED, mono=True)

        text(draw, d((28, 62)), "RITU", size=122 * s, fill=TEXT, serif=True)
        text(draw, d((330, 134)), "bodyweight protocol", size=24 * s, fill=SOFT, serif=True, italic=True)

        sweep = int((i / total) * 300)
        draw.line(d((34, 196, 34 + sweep, 196)), fill=CYAN, width=2 * s)

        blink = EMERALD if (i // 6) % 2 == 0 else FAINT
        text(
            draw,
            d((34, 218)),
            "7 HARI  ·  15–20 MENIT  ·  55 SET  ·  TANPA ALAT",
            size=14 * s,
            fill=MUTED,
            mono=True,
        )
        draw.rectangle(d((464, 216, 478, 238)), fill=blink)

        cards = [
            ("55", "SET TERLACAK", CYAN),
            ("2", "HARI REST", EMERALD),
            ("0", "ALAT DIBUTUHKAN", AMBER),
        ]
        for idx, (value, label, tone) in enumerate(cards):
            x, y = 660, 58 + idx * 62
            draw.rounded_rectangle(d((x, y, x + 250, y + 50)), radius=8 * s, fill=SURFACE, outline=LINE, width=s)
            draw.rounded_rectangle(d((x, y, x + 3, y + 50)), fill=tone)
            text(draw, d((x + 16, y + 8)), value, size=24 * s, fill=tone, serif=True)
            text(draw, d((x + 64, y + 17)), label, size=11 * s, fill=SOFT, mono=True)

        sx = int((i / total) * W)
        draw.line(d((sx, 0, sx, H)), fill="#1d3a5c", width=s)

        frames.append(img.resize((W, H), Image.Resampling.LANCZOS))
    save_gif(frames, "hero.gif", 70)


def timer_gif():
    W, H = 720, 320
    frames = []
    stages = [45, 44, 43, 42, 41, 40, 45, 75, 74, 73, 72, 71, 70, 69, 68, 67, 75, 0, 0]
    for i, remaining in enumerate(stages):
        img, draw, s = new_frame(W, H)
        d = lambda box: tuple(v * s for v in box)
        hairline_grid(draw, W * s, H * s, 36 * s)

        draw.rounded_rectangle(d((28, 26, 692, 294)), radius=18 * s, fill=SURFACE, outline=LINE, width=s)
        draw.rounded_rectangle(d((28, 26, 692, 29)), radius=2 * s, fill=CYAN)

        text(draw, d((56, 50)), "REST TIMER / CUSTOM DURATION", size=13 * s, fill=MUTED, mono=True)
        done = remaining == 0 and i > 15
        label = "SELESAI · BEEP" if done else f"SISA {remaining:02d} DETIK"
        text(draw, d((56, 76)), label, size=13 * s, fill=EMERALD if done else SOFT, mono=True)

        shown = 0 if done else remaining
        clock = f"{shown // 60:02d}:{shown % 60:02d}"
        text(draw, d((56, 106)), clock, size=78 * s, fill=EMERALD if shown == 0 else TEXT, mono=True)
        text(draw, d((444, 152)), "detik bebas 1–3600", size=13 * s, fill=MUTED, mono=True)

        for idx, preset in enumerate((40, 45, 60)):
            x = 56 + idx * 82
            active = preset == (45 if i < 6 else 75)
            fill = CYAN if active else SURFACE_2
            fg = BG if active else MUTED
            draw.rounded_rectangle(d((x, 222, x + 70, 260)), radius=12 * s, fill=fill)
            text(draw, d((x + 35, 235)), f"{preset}d", size=13 * s, fill=fg, bold=True, mono=True, anchor="mm")

        draw.rounded_rectangle(d((330, 222, 452, 260)), radius=10 * s, fill=SURFACE_2, outline=CYAN, width=s)
        text(draw, d((391, 241)), "75", size=14 * s, fill=CYAN, mono=True, anchor="mm")

        pulse = i % 3 == 0
        draw.rounded_rectangle(d((486, 222, 664, 260)), radius=12 * s, fill=CYAN if pulse else "#1b9fb5")
        text(draw, d((575, 241)), "MULAI / ULANGI", size=12 * s, fill=BG, bold=True, mono=True, anchor="mm")

        denom = 45 if i < 6 else 75
        progress = (denom - shown) / denom
        draw.rounded_rectangle(d((56, 276, 664, 284)), radius=4 * s, fill="#1b2942")
        draw.rounded_rectangle(
            d((56, 276, 56 + int(608 * progress), 284)),
            radius=4 * s,
            fill=EMERALD if shown == 0 else CYAN,
        )

        frames.append(img.resize((W, H), Image.Resampling.LANCZOS))
    save_gif(frames, "timer.gif", 95)


def mobile_gif():
    W, H = 360, 640
    days = ["SENIN", "SELASA", "RABU", "KAMIS", "JUMAT", "SABTU", "MINGGU"]
    active_sequence = [6, 6, 6, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6]
    frames = []
    for i, active in enumerate(active_sequence):
        img, draw, s = new_frame(W, H)
        d = lambda box: tuple(v * s for v in box)
        hairline_grid(draw, W * s, H * s, 30 * s)

        draw.rounded_rectangle(d((12, 12, 348, 628)), radius=30 * s, fill="#0b1324", outline=LINE, width=2 * s)
        draw.rounded_rectangle(d((20, 20, 340, 620)), radius=24 * s, fill=SURFACE)

        draw.rounded_rectangle(d((34, 38, 60, 64)), radius=6 * s, outline=CYAN, width=s)
        text(draw, d((47, 51)), "R", size=17 * s, fill=CYAN, serif=True, anchor="mm")
        text(draw, d((72, 43)), "RITU", size=14 * s, fill=TEXT, serif=True)
        text(draw, d((222, 45)), "10:01", size=13 * s, fill=SOFT, mono=True)
        draw.rounded_rectangle(d((276, 38, 326, 66)), radius=12 * s, fill=CYAN)
        text(draw, d((301, 52)), "Timer", size=11 * s, fill=BG, bold=True, mono=True, anchor="mm")

        text(draw, d((34, 86)), "Latihan hari ini", size=26 * s, fill=TEXT, serif=True)
        text(draw, d((34, 124)), "15–20 menit · tanpa alat", size=11 * s, fill=MUTED, mono=True)
        draw.line(d((34, 152, 326, 152)), fill=LINE, width=s)

        tab_w, gap = 78, 8
        strip_x, strip_w = 34, 292
        offset = max(0, active * (tab_w + gap) - 100)
        text(draw, d((34, 166)), "PILIH HARI  →  auto-center saat aktif", size=9 * s, fill=FAINT, mono=True)
        for idx, day in enumerate(days):
            x = strip_x + idx * (tab_w + gap) - offset
            if x + tab_w < strip_x - 10 or x > strip_x + strip_w + 10:
                continue
            is_active = idx == active
            is_today = idx == 6
            draw.rounded_rectangle(d((x, 186, x + tab_w, 226)), radius=10 * s, fill=CYAN if is_active else SURFACE_2)
            text(
                draw,
                d((x + tab_w / 2, 206)),
                day[:3],
                size=10 * s,
                fill=BG if is_active else SOFT,
                bold=is_active,
                mono=True,
                anchor="mm",
            )
            if is_today and not is_active:
                draw.rounded_rectangle(d((x + tab_w - 18, 190, x + tab_w - 6, 202)), radius=3 * s, fill=AMBER)

        draw.line(d((34, 246, 326, 246)), fill=CYAN, width=2 * s)
        text(draw, d((34, 258)), f"HARI {days[active]}", size=10 * s, fill=CYAN, mono=True)
        text(draw, d((34, 278)), "Push-up · Squat · Plank", size=17 * s, fill=TEXT, serif=True)

        done_count = min(3, i % 4)
        rows = ["3×8 Push-up", "3×12 Squat", "3×30d Plank"]
        for row in range(3):
            y = 316 + row * 58
            done = row < done_count
            draw.rounded_rectangle(d((34, y, 326, y + 48)), radius=10 * s, fill=SURFACE_2, outline=LINE, width=s)
            draw.rounded_rectangle(d((46, y + 12, 70, y + 36)), radius=6 * s, fill=EMERALD if done else "#1b2942")
            if done:
                draw.line(d((52, y + 24, 58, y + 30)), fill=BG, width=2 * s)
                draw.line(d((58, y + 30, 66, y + 18)), fill=BG, width=2 * s)
            text(draw, d((82, y + 10)), rows[row], size=12 * s, fill=SOFT)
            text(draw, d((82, y + 28)), f"set {row + 1}/3 · istirahat 45d", size=9 * s, fill=MUTED, mono=True)

        progress = done_count / 3
        draw.rounded_rectangle(d((34, 506, 326, 514)), radius=4 * s, fill="#1b2942")
        draw.rounded_rectangle(d((34, 506, 34 + int(292 * progress), 514)), radius=4 * s, fill=EMERALD)
        text(draw, d((34, 526)), f"PROGRES {round(progress * 100)}%", size=10 * s, fill=EMERALD, mono=True)

        ripple = (i % 4) * 18
        if ripple:
            draw.ellipse(d((276 - ripple, 556 - ripple, 276 + ripple, 556 + ripple)), outline=CYAN, width=s)
        draw.rounded_rectangle(d((252, 542, 326, 578)), radius=14 * s, fill=CYAN)
        text(draw, d((289, 560)), "Istirahat", size=11 * s, fill=BG, bold=True, mono=True, anchor="mm")

        frames.append(img.resize((W, H), Image.Resampling.LANCZOS))
    save_gif(frames, "mobile.gif", 85)


if __name__ == "__main__":
    hero_gif()
    timer_gif()
    mobile_gif()
