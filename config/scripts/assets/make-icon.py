"""Draws Tarn's placeholder icons and logo: two peaks above a mountain lake.

Needs Pillow. Run from the repository root:
  python3 config/scripts/assets/make-icon.py
  node config/scripts/desktop-distribution/windows/trim-windows-icon-source.mjs   # icon.ico
`resources/build/icon.icns` is made from `resources/build/icon.png` with iconutil.
"""
from PIL import Image, ImageDraw, ImageFont

SIZE = 1024
HORIZON = 600
SUPERSAMPLE = 4

DEFAULT = {
    "sky": ((16, 42, 67), (38, 92, 120)),
    "peak": (226, 236, 240),
    "water": ((64, 160, 176), (20, 78, 102)),
}
BLUE = {
    "sky": ((30, 84, 214), (92, 150, 250)),
    "peak": (240, 246, 255),
    "water": ((66, 130, 246), (20, 70, 200)),
}

# The one-colour mark, in the logo's 318.6 x 202.67 box. Keep in step with resources/logo.svg.
MARK_BOX = (318.60232, 202.66667)
MARK_PEAKS = (
    ((14, 132), (124, 6), (181, 71), (128, 132)),
    ((144, 132), (221, 44), (304, 132)),
)
MARK_BARS = ((30, 148, 288, 164), (90, 180, 228, 196))


def mix(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def scene(palette):
    """The lake scene, filling the whole square."""
    image = Image.new("RGB", (SIZE, SIZE))
    draw = ImageDraw.Draw(image)
    for y in range(SIZE):
        if y < HORIZON:
            colour = mix(*palette["sky"], y / HORIZON)
        else:
            colour = mix(*palette["water"], min(1, (y - HORIZON) / 360))
        draw.line((0, y, SIZE, y), fill=colour)
        for x, top, half in ((400, 260, 260), (660, 340, 220)):
            if top <= y < HORIZON:
                spread = (y - top) * half / (HORIZON - top)
                shade = mix(palette["peak"], palette["sky"][1], (y - top) / (HORIZON - top) * 0.7)
                draw.line((x - spread, y, x + spread, y), fill=shade)
        if y >= HORIZON and (y - HORIZON) % 70 < 10:
            reach = 300 - (y - HORIZON) * 0.4
            draw.line((512 - reach, y, 512 + reach, y), fill=mix(colour, (255, 255, 255), 0.35))
    return image


def tile(palette, margin=64):
    """The scene on a rounded square with transparent margins."""
    side = SIZE - 2 * margin
    mask = Image.new("L", (side * SUPERSAMPLE,) * 2)
    radius = round(side * 220 / 896) * SUPERSAMPLE
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, *(n - 1 for n in mask.size)), radius, fill=255)
    face = scene(palette).crop((64, 64, 960, 960)).resize((side, side), Image.LANCZOS)
    image = Image.new("RGBA", (SIZE, SIZE))
    image.paste(face, (margin, margin), mask.resize((side, side), Image.LANCZOS))
    return image


def mark(width, height, colour):
    """The one-colour mark, stretched to exactly width x height."""
    scale = 8
    sx, sy = width * scale / MARK_BOX[0], height * scale / MARK_BOX[1]
    alpha = Image.new("L", (width * scale, height * scale))
    draw = ImageDraw.Draw(alpha)
    for peak in MARK_PEAKS:
        draw.polygon([(x * sx, y * sy) for x, y in peak], fill=255)
    for x0, y0, x1, y1 in MARK_BARS:
        box = (x0 * sx, y0 * sy, x1 * sx, y1 * sy)
        draw.rounded_rectangle(box, (y1 - y0) / 2 * sy, fill=255)
    image = Image.new("RGBA", (width, height), (*colour, 0))
    image.putalpha(alpha.resize((width, height), Image.LANCZOS))
    return image


def with_dev_badge(image):
    size = image.width
    big = image.resize((size * SUPERSAMPLE,) * 2, Image.LANCZOS)
    draw = ImageDraw.Draw(big)
    radius, centre = size * 0.09 * SUPERSAMPLE, size * 0.86 * SUPERSAMPLE
    draw.ellipse((centre - radius, centre - radius, centre + radius, centre + radius), (255, 107, 44))
    font = ImageFont.load_default(radius * 1.2)
    draw.text((centre, centre), "D", "white", font, anchor="mm", stroke_width=size // 128)
    return big.resize((size, size), Image.LANCZOS)


def centred(image, size):
    canvas = Image.new("RGBA", (size, size), (*image.getpixel((0, 0))[:3], 0))
    canvas.paste(image, ((size - image.width) // 2, (size - image.height) // 2))
    return canvas


def main():
    small = (256, 256)
    classic, blue = tile(DEFAULT), tile(BLUE)
    classic.save("resources/build/icon.png")
    classic.resize(small, Image.LANCZOS).save("resources/icon.png")
    with_dev_badge(tile(DEFAULT, 72).resize(small, Image.LANCZOS)).save("resources/icon-dev.png")
    with_dev_badge(tile(DEFAULT, 100).resize(small, Image.LANCZOS)).save("resources/icon-dev-mac.png")
    blue.save("resources/app-icons/tarn-blue.png")
    blue.resize(small, Image.LANCZOS).save(
        "src/renderer/src/assets/app-icons/tarn-blue-preview.webp", lossless=True
    )
    mark(22, 14, (0, 0, 0)).save("resources/tray/orca-menu-barTemplate.png")
    mark(44, 28, (0, 0, 0)).save("resources/tray/orca-menu-barTemplate@2x.png")

    scene(DEFAULT).save("mobile/assets/icon.png")
    scene(DEFAULT).resize((48, 48), Image.LANCZOS).save("mobile/assets/favicon.png")
    centred(mark(480, 305, (255, 255, 255)), SIZE).save("mobile/assets/adaptive-icon.png")
    centred(mark(44, 28, (0, 0, 0)), 56).save("mobile/assets/notification-icon.png")
    mark(400, 255, (255, 255, 255)).save("mobile/assets/splash-icon.png")
    sizes = [(n, n) for n in (16, 32, 48, 64, 128, 256)]
    classic.save("docs/site/public/docs/favicon.ico", sizes=sizes)


if __name__ == "__main__":
    main()
