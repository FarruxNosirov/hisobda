#!/usr/bin/env python3
"""Hisobda app icon generator — bold coin style."""

import os, json, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ICON_DIR  = os.path.dirname(os.path.abspath(__file__))
FONT_PATH = "/System/Library/Fonts/SFNS.ttf"

# Background gradient — deep royal blue
BG_TOP    = (30,  80, 190)   # #1E50BE
BG_BOTTOM = (10,  35, 110)   # #0A236E

# Coin colors
COIN_OUTER = (255, 255, 255, 255)
COIN_INNER = (240, 246, 255, 255)   # Very faint blue-white
RING_COLOR = (190, 215, 255, 160)   # Soft blue ring


def rounded_rect_mask(size: int, radius: float = 0.225) -> Image.Image:
    r   = int(size * radius)
    img = Image.new("L", (size, size), 0)
    d   = ImageDraw.Draw(img)
    d.rounded_rectangle([0, 0, size - 1, size - 1], radius=r, fill=255)
    return img


def gradient_bg(size: int) -> Image.Image:
    img = Image.new("RGBA", (size, size))
    for y in range(size):
        t = y / size
        r = int(BG_TOP[0] + (BG_BOTTOM[0] - BG_TOP[0]) * t)
        g = int(BG_TOP[1] + (BG_BOTTOM[1] - BG_TOP[1]) * t)
        b = int(BG_TOP[2] + (BG_BOTTOM[2] - BG_TOP[2]) * t)
        ImageDraw.Draw(img).line([(0, y), (size - 1, y)], fill=(r, g, b, 255))
    return img


def make_icon(size: int) -> Image.Image:
    # 1. Background
    bg     = gradient_bg(size)
    mask   = rounded_rect_mask(size)
    result = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    result.paste(bg, mask=mask)

    draw = ImageDraw.Draw(result)
    cx, cy = size // 2, size // 2

    # 2. Drop shadow behind coin
    shadow_r   = int(size * 0.37)
    shadow_off = int(size * 0.035)
    shadow_img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    ImageDraw.Draw(shadow_img).ellipse([
        cx - shadow_r + shadow_off, cy - shadow_r + shadow_off,
        cx + shadow_r + shadow_off, cy + shadow_r + shadow_off,
    ], fill=(0, 0, 0, 80))
    shadow_img = shadow_img.filter(ImageFilter.GaussianBlur(size * 0.03))
    result = Image.alpha_composite(result, shadow_img)
    draw = ImageDraw.Draw(result)

    # 3. Outer white coin
    coin_r = int(size * 0.365)
    draw.ellipse(
        [cx - coin_r, cy - coin_r, cx + coin_r, cy + coin_r],
        fill=COIN_OUTER,
    )

    # 4. Inner coin fill (very light blue tint)
    inner_r = int(coin_r * 0.96)
    draw.ellipse(
        [cx - inner_r, cy - inner_r, cx + inner_r, cy + inner_r],
        fill=COIN_INNER,
    )

    # 5. Thin ring inside coin (decorative border)
    ring_r = int(coin_r * 0.83)
    ring_w = max(2, int(size * 0.016))
    draw.ellipse(
        [cx - ring_r, cy - ring_r, cx + ring_r, cy + ring_r],
        outline=RING_COLOR,
        width=ring_w,
    )

    # 6. Bold "H" — large, centered, rich blue
    h_size = int(size * 0.38)
    try:
        h_font = ImageFont.truetype(FONT_PATH, h_size)
    except Exception:
        h_font = ImageFont.load_default()

    bb  = h_font.getbbox("H")
    lw  = bb[2] - bb[0]
    lh  = bb[3] - bb[1]
    hx  = cx - lw // 2 - bb[0]
    hy  = cy - lh // 2 - bb[1] - int(size * 0.012)

    # Draw H with a subtle stroke for boldness
    h_color  = (20, 55, 155, 255)   # #14379B — rich dark blue
    outline_color = (15, 40, 120, 80)
    stroke = max(1, int(size * 0.008))
    for ox in range(-stroke, stroke + 1):
        for oy in range(-stroke, stroke + 1):
            if ox == 0 and oy == 0:
                continue
            draw.text((hx + ox, hy + oy), "H", font=h_font, fill=outline_color)
    draw.text((hx, hy), "H", font=h_font, fill=h_color)

    return result.convert("RGB")


IOS_SPECS = [
    (40,   "icon-20@2x.png",  "iphone",        "2x", "20x20"),
    (60,   "icon-20@3x.png",  "iphone",        "3x", "20x20"),
    (58,   "icon-29@2x.png",  "iphone",        "2x", "29x29"),
    (87,   "icon-29@3x.png",  "iphone",        "3x", "29x29"),
    (80,   "icon-40@2x.png",  "iphone",        "2x", "40x40"),
    (120,  "icon-40@3x.png",  "iphone",        "3x", "40x40"),
    (120,  "icon-60@2x.png",  "iphone",        "2x", "60x60"),
    (180,  "icon-60@3x.png",  "iphone",        "3x", "60x60"),
    (1024, "icon-1024.png",   "ios-marketing", "1x", "1024x1024"),
]

ANDROID_SPECS = [
    (48,  "mipmap-mdpi"),
    (72,  "mipmap-hdpi"),
    (96,  "mipmap-xhdpi"),
    (144, "mipmap-xxhdpi"),
    (192, "mipmap-xxxhdpi"),
]


def save_ios():
    asset_dir = os.path.join(
        ICON_DIR, "ios", "Hisobda", "Images.xcassets", "AppIcon.appiconset"
    )
    cache, images_json = {}, []
    for px, fname, idiom, scale, sz in IOS_SPECS:
        if px not in cache:
            cache[px] = make_icon(px)
        cache[px].save(os.path.join(asset_dir, fname), "PNG")
        images_json.append({"idiom": idiom, "scale": scale, "size": sz, "filename": fname})
        print(f"  iOS {px}×{px}  {fname}")
    with open(os.path.join(asset_dir, "Contents.json"), "w") as f:
        json.dump({"images": images_json, "info": {"author": "xcode", "version": 1}}, f, indent=2)
    print("  Contents.json ✓")


def save_android():
    res_dir = os.path.join(ICON_DIR, "android", "app", "src", "main", "res")
    for px, folder in ANDROID_SPECS:
        img = make_icon(px)
        for name in ("ic_launcher.png", "ic_launcher_round.png"):
            img.save(os.path.join(res_dir, folder, name), "PNG")
        print(f"  Android {px}×{px}  {folder}/")


if __name__ == "__main__":
    print("[iOS]")
    save_ios()
    print("[Android]")
    save_android()
    print("Tayyor! ✓")
