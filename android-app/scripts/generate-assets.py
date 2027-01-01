#!/usr/bin/env python3
"""Regenerate Android launcher icons + splash screens from ../dist/icons/icon-512.png.
Splash background: #21194F (matches PWA manifest background_color)."""
from PIL import Image, ImageDraw
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT.parent / "dist" / "icons" / "icon-512.png"
RES = ROOT / "android" / "app" / "src" / "main" / "res"
BG = (0x21, 0x19, 0x4F, 255)
icon = Image.open(SRC).convert("RGBA")

def save(img, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path, "PNG")
    print(path.relative_to(ROOT), img.size)

# Launcher icons (legacy square, round, adaptive foreground) per density
for density, legacy, fg in [("mdpi",48,108),("hdpi",72,162),("xhdpi",96,216),("xxhdpi",144,324),("xxxhdpi",192,432)]:
    d = RES / f"mipmap-{density}"
    save(icon.resize((legacy,legacy), Image.LANCZOS), d/"ic_launcher.png")
    save(icon.resize((fg,fg), Image.LANCZOS), d/"ic_launcher_foreground.png")
    rnd = icon.resize((legacy,legacy), Image.LANCZOS)
    mask = Image.new("L",(legacy,legacy),0)
    ImageDraw.Draw(mask).ellipse((0,0,legacy-1,legacy-1), fill=255)
    rnd.putalpha(mask)
    save(rnd, d/"ic_launcher_round.png")

# Splash screens: #21194F background, icon centered at ~42% of the short edge
splashes = {
    "drawable": (480,320),
    "drawable-land-mdpi": (480,320), "drawable-land-hdpi": (800,480),
    "drawable-land-xhdpi": (1280,720), "drawable-land-xxhdpi": (1600,960),
    "drawable-land-xxxhdpi": (1920,1280),
    "drawable-port-mdpi": (320,480), "drawable-port-hdpi": (480,800),
    "drawable-port-xhdpi": (720,1280), "drawable-port-xxhdpi": (960,1600),
    "drawable-port-xxxhdpi": (1280,1920),
}
for folder,(w,h) in splashes.items():
    canvas = Image.new("RGBA",(w,h),BG)
    s = int(min(w,h)*0.42)
    canvas.alpha_composite(icon.resize((s,s), Image.LANCZOS), ((w-s)//2,(h-s)//2))
    save(canvas.convert("RGB"), RES/folder/"splash.png")
