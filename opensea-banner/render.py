#!/usr/bin/env python3
"""Render the Soft7 collection-banner loop from one 2x master.

Shot list: SHOT-LIST.md. Do not upload the outputs.
"""
import math
import shutil
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent
MASTER = (6400, 2400)  # 2x of 3200x1200, exact 8:3
OUT = (3200, 1200)
N = 77
FPS = 10

def phase_angle(i):
    return (i / N) * math.tau

def bump(p, a, b):
    if p <= a or p >= b:
        return 0.0
    u = (p - a) / (b - a)
    return math.sin(math.pi * u) ** 2

def lerp(a, b, t):
    return a + (b - a) * t

def noise_field(w, h, seed):
    rng = np.random.default_rng(seed)
    small = (rng.random((max(8, h // 80), max(12, w // 80))) * 255).astype(np.uint8)
    img = Image.fromarray(small, "L").resize((w // 4, h // 4), Image.Resampling.BICUBIC)
    img = img.filter(ImageFilter.GaussianBlur(28))
    img = img.resize((w, h), Image.Resampling.BICUBIC)
    return np.asarray(img).astype(np.float32) / 255.0

def radial_sprite(size, inner, outer):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    px = img.load()
    c = (size - 1) / 2
    for y in range(size):
        for x in range(size):
            d = math.hypot(x - c, y - c) / c
            if d >= 1:
                continue
            t = (1 - d) ** 2
            col = tuple(int(lerp(outer[i], inner[i], t)) for i in range(4))
            px[x, y] = col
    return img

def polygon_sprite(draw_fn, box):
    img = Image.new("RGBA", box, (0, 0, 0, 0))
    draw_fn(ImageDraw.Draw(img))
    return img

def wing(draw, cx, cy, s, flip, fill):
    x = -1 if flip else 1
    pts = [
        (cx + 18 * s * 0, cy),
        (cx + x * 80 * s, cy - 36 * s),
        (cx + x * 210 * s, cy - 92 * s),
        (cx + x * 250 * s, cy - 48 * s),
        (cx + x * 150 * s, cy - 8 * s),
        (cx + x * 230 * s, cy + 18 * s),
        (cx + x * 120 * s, cy + 28 * s),
        (cx + x * 40 * s, cy + 18 * s),
    ]
    draw.polygon(pts, fill=fill)

def make_phoenix():
    s = 4.2
    box = (2200, 1600)
    img = Image.new("RGBA", box, (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    cx, cy = 1100, 700
    gold = (232, 184, 92, 235)
    deep = (120, 48, 22, 230)
    hot = (255, 214, 140, 245)
    wing(d, cx, cy - 20, s, False, gold)
    wing(d, cx, cy - 20, s, True, gold)
    d.polygon([
        (cx, cy - 150 * s * 0.28),
        (cx + 34 * s, cy + 10 * s),
        (cx + 16 * s, cy + 120 * s),
        (cx - 16 * s, cy + 120 * s),
        (cx - 34 * s, cy + 10 * s),
    ], fill=deep)
    d.ellipse((cx - 22 * s, cy - 78 * s, cx + 22 * s, cy - 28 * s), fill=hot)
    d.polygon([(cx + 8 * s, cy - 58 * s), (cx + 36 * s, cy - 50 * s), (cx + 10 * s, cy - 42 * s)], fill=gold)
    for i, dx in enumerate((-18, 0, 18)):
        d.polygon([
            (cx + dx * s, cy + 100 * s),
            (cx + (dx - 10) * s, cy + 210 * s),
            (cx + (dx + 8) * s, cy + 196 * s),
        ], fill=(255, 122, 42, 220) if i != 1 else (246, 223, 160, 230))
    return img

def make_plane(kind):
    img = Image.new("RGBA", (900, 280), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    ink = (214, 222, 232, 210)
    if kind == "loening":
        d.polygon([(70, 150), (250, 118), (620, 132), (700, 168), (250, 188)], fill=ink)
        d.polygon([(180, 128), (430, 78), (470, 128)], fill=ink)
        d.polygon([(210, 150), (400, 168), (360, 196)], fill=ink)
        d.polygon([(560, 110), (640, 70), (655, 128)], fill=ink)
        d.ellipse((250, 188, 310, 230), outline=ink, width=6)
    else:
        d.polygon([(40, 150), (520, 132), (760, 150), (520, 168), (80, 172)], fill=ink)
        d.polygon([(300, 150), (470, 70), (500, 150)], fill=ink)
        d.polygon([(80, 148), (150, 108), (180, 150)], fill=ink)
        d.line([(500, 120), (760, 150)], fill=(246, 223, 160, 180), width=4)
    return img

def blit(base, sprite, x, y, alpha=1.0):
    if alpha <= 0.004:
        return
    spr = sprite
    if alpha < 0.999:
        arr = np.array(spr)
        arr[..., 3] = (arr[..., 3].astype(np.float32) * alpha).astype(np.uint8)
        spr = Image.fromarray(arr, "RGBA")
    base.alpha_composite(spr, (int(x), int(y)))

def heptagram(draw, cx, cy, r, alpha):
    pts = []
    for i in range(7):
        a = -math.pi / 2 + i * math.tau / 7
        pts.append((cx + math.cos(a) * r, cy + math.sin(a) * r))
    ink = (246, 223, 160, int(255 * alpha))
    for i in range(7):
        j = (i + 2) % 7
        draw.line([pts[i], pts[j]], fill=ink, width=3)
    return pts

def mark(draw, cx, cy, r, alpha):
    pts = []
    for i in range(7):
        a = -math.pi / 2 + i * math.tau / 7
        pts.append((cx + math.cos(a) * r, cy + math.sin(a) * r))
    ink = (204, 255, 0, int(180 * alpha))
    draw.polygon(pts, outline=ink)

def paint(i, fog_layers, phoenix, loening, racer, variant):
    w, h = MASTER
    p = i / N
    rise = 0.5 - 0.5 * math.cos(math.tau * p)  # 0 at seam, 1 at mid
    img = Image.new("RGBA", MASTER, (8, 10, 22, 255))
    d = ImageDraw.Draw(img, "RGBA")
    # water
    d.rectangle((0, int(h * 0.62), w, h), fill=(12, 22, 36, 255))
    moon_x, moon_y = int(w * 0.78), int(h * 0.16)
    glow = Image.new("RGBA", MASTER, (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow, "RGBA")
    gd.ellipse((moon_x - 70, moon_y - 70, moon_x + 70, moon_y + 70), fill=(246, 223, 160, 230))
    gd.ellipse((moon_x - 280, moon_y - 280, moon_x + 280, moon_y + 280), fill=(232, 194, 122, 28))
    img.alpha_composite(glow)
    # a soft moon column on the water, not a waveform
    d.polygon([
        (moon_x - 18, int(h * 0.62)),
        (moon_x + 18, int(h * 0.62)),
        (moon_x + 90, h),
        (moon_x - 90, h),
    ], fill=(246, 223, 160, 28))
    fog_a = 0.62 + 0.22 * math.cos(math.tau * p)
    arr = np.array(img)
    for li, (field, speed, tint) in enumerate(fog_layers):
        shift = int(round(speed * math.sin(math.tau * p)))
        layer = np.roll(field, shift, axis=1)
        a = fog_a * (0.28 + 0.08 * li)
        rgb = arr[..., :3].astype(np.float32)
        veil = np.array(tint, dtype=np.float32)
        rgb += (veil - rgb) * (layer[..., None] * a)
        arr[..., :3] = np.clip(rgb, 0, 255).astype(np.uint8)
    img = Image.fromarray(arr, "RGBA")
    d = ImageDraw.Draw(img, "RGBA")
    # faint background craft
    if variant == "full":
        plane_a = bump(p, 0.06, 0.40)
        if plane_a:
            x = lerp(w * 0.02, w * 0.62, (p - 0.06) / 0.34)
            blit(img, loening, x, h * 0.20, plane_a * 0.55)
        arc_a = bump(p, 0.24, 0.50)
        if arc_a:
            touch_x, touch_y = w * 0.62, h * 0.66
            for ring in range(3):
                rw, rh = 70 + ring * 48, 22 + ring * 14
                d.ellipse((touch_x - rw, touch_y - rh, touch_x + rw, touch_y + rh),
                          outline=(246, 223, 160, int(140 * arc_a / (ring + 1))), width=2)
            x0, y0 = w * 0.30, h * 0.34
            pts = []
            for s in range(24):
                u = s / 23
                x = lerp(x0, touch_x, u)
                y = lerp(y0, touch_y, u) + math.sin(u * 9 + p * math.tau) * 16 * (1 - u)
                pts.append((x, y))
            d.line(pts, fill=(230, 240, 255, int(170 * arc_a)), width=2)
        racer_a = bump(p, 0.42, 0.70)
        if racer_a:
            u = (p - 0.42) / 0.28
            x = lerp(w * 0.78, w * 0.18, u)
            blit(img, racer, x, h * 0.08, racer_a * 0.45)
    # condensing stars, upper sky, periodic
    star_a = rise
    rng = np.random.default_rng(7)
    for n in range(48):
        sx = rng.random() * w
        sy = rng.random() * h * 0.42
        if sx < w * 0.18 and sy > h * 0.72:
            continue
        r = 1.2 + (n % 3)
        d.ellipse((sx, sy, sx + r, sy + r), fill=(246, 223, 160, int(180 * star_a)))
    # phoenix, always
    px = (w - phoenix.width) // 2
    py = int(h * 0.08)
    blit(img, phoenix, px, py, 0.94)
    cx, cy = w / 2, h * 0.46
    radius = h * 0.16
    star_alpha = 0.28 + 0.62 * rise
    pts = heptagram(d, cx, cy, radius, star_alpha)
    mark(d, cx, cy, radius * 0.22, star_alpha)
    # seven embers travel from a low rest to the star points and back
    ember = radial_sprite(96, (255, 244, 220, 255), (255, 122, 42, 0))
    for i in range(7):
        rest = (cx + (pts[i][0] - cx) * 0.42, cy + radius * 0.72)
        x = lerp(rest[0], pts[i][0], rise)
        y = lerp(rest[1], pts[i][1], rise)
        # keep the cluster in the center third
        x = min(w * 0.70, max(w * 0.30, x))
        y = min(h * 0.70, max(h * 0.28, y))
        blit(img, ember, x - 48, y - 48, 0.85)
        d.ellipse((pts[i][0] - 4, pts[i][1] - 4, pts[i][0] + 4, pts[i][1] + 4),
                  fill=(246, 223, 160, int(220 * star_alpha)))
    # avatar corner stays empty of symbols: already avoided
    return img.resize(OUT, Image.Resampling.LANCZOS)

def encode(frame_dir, dest, video_vf, gif_vf):
    dest.parent.mkdir(parents=True, exist_ok=True)
    pattern = str(frame_dir / "f_%03d.png")
    subprocess.check_call([
        "ffmpeg", "-y", "-framerate", str(FPS), "-i", pattern,
        "-vf", video_vf, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18",
        "-movflags", "+faststart", str(dest.with_suffix(".mp4")),
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    subprocess.check_call([
        "ffmpeg", "-y", "-framerate", str(FPS), "-i", pattern,
        "-vf", video_vf, "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "33",
        "-cpu-used", "4", "-deadline", "good", "-an", "-row-mt", "1",
        str(dest.with_suffix(".webm")),
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    pal = frame_dir / "pal.png"
    subprocess.check_call([
        "ffmpeg", "-y", "-framerate", str(FPS), "-i", pattern,
        "-vf", gif_vf + ",palettegen=stats_mode=diff", str(pal),
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    subprocess.check_call([
        "ffmpeg", "-y", "-framerate", str(FPS), "-i", pattern, "-i", str(pal),
        "-lavfi", gif_vf + "[x];[x][1:v]paletteuse=dither=bayer:bayer_scale=3",
        str(dest.with_suffix(".gif")),
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

def run_variant(name, fog, phoenix, loening, racer):
    tmp = Path("/tmp/s7-banner") / name
    if tmp.exists():
        shutil.rmtree(tmp)
    tmp.mkdir(parents=True)
    out = ROOT / name
    out.mkdir(parents=True, exist_ok=True)
    print("render", name)
    first = None
    for i in range(N):
        frame = paint(i, fog, phoenix, loening, racer, name)
        frame.save(tmp / f"f_{i:03d}.png")
        if i == 0:
            first = frame
            frame.save(out / "still.png")
        if i == 38:
            frame.save(out / "still-peak.png")
        if i % 11 == 0:
            print(" ", i)
    # seam check: a frame at phase 0 equals the mathematical wrap
    check = paint(0, fog, phoenix, loening, racer, name)
    diff = np.abs(np.asarray(first).astype(int) - np.asarray(check).astype(int)).max()
    print(name, "redraw max diff", int(diff))
    encode(tmp, out / "banner", "scale=3200:1200:flags=lanczos",
           "scale=1600:600:flags=lanczos,fps=10")
    mw = 2134
    x0 = (OUT[0] - mw) // 2
    encode(tmp, out / "banner-mobile", f"crop={mw}:{OUT[1]}:{x0}:0",
           f"crop={mw}:{OUT[1]}:{x0}:0,scale=1280:720:flags=lanczos,fps=10")
    # gif is written by encode onto banner.gif at full delivery size; also a lighter gif
    for label in ("banner", "banner-mobile"):
        gif = out / f"{label}.gif"
        if gif.exists():
            print(label, "gif", gif.stat().st_size)

def main():
    print("master", MASTER, "frames", N)
    fog = [
        (noise_field(*MASTER, 3), 80, (210, 216, 224)),
        (noise_field(*MASTER, 11), 40, (168, 178, 196)),
        (noise_field(*MASTER, 21), 16, (236, 226, 206)),
    ]
    raw_phoenix = make_phoenix()
    phoenix = raw_phoenix.resize(
        (3000, int(3000 * raw_phoenix.height / raw_phoenix.width)),
        Image.Resampling.LANCZOS,
    )
    loening = make_plane("loening")
    racer = make_plane("h1")
    run_variant("full", fog, phoenix, loening, racer)
    run_variant("phoenix-only", fog, phoenix, loening, racer)
    print("done")

if __name__ == "__main__":
    main()
