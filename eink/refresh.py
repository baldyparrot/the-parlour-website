#!/usr/bin/env python3
"""
E-ink display refresh script for Raspberry Pi.

Captures the /eink dashboard via headless Chromium, converts to
the ACeP 7-color palette, and pushes it to a Waveshare e-paper display.

Tested with:
  - Waveshare 5.65" ACeP 7-color (600×448)
  - Waveshare 7.3" ACeP 7-color (800×480)

Setup:
  pip install -r requirements.txt
  playwright install chromium

Usage:
  python refresh.py [--once] [--interval 60] [--url http://mac.local:5173/eink]

For continuous display, run as a systemd service (see refresh.service).
"""

import argparse
import sys
import time
import os
from pathlib import Path

try:
    from playwright.sync_api import sync_playwright
    from PIL import Image
    import io
except ImportError:
    print("Missing dependencies. Run: pip install -r requirements.txt && playwright install chromium")
    sys.exit(1)

# ── Waveshare display sizes ───────────────────────────────────────────────────

DISPLAY_SIZES = {
    "5.65": (600, 448),
    "7.3": (800, 480),
    "10.3": (1872, 1404),
    "13.3": (1600, 1200),
}

# ACeP 7-color palette (matches the React dashboard)
EINK_PALETTE = [
    (0, 0, 0),        # 0 Black
    (255, 255, 255),  # 1 White
    (196, 30, 58),    # 2 Red
    (45, 106, 45),    # 3 Green
    (26, 58, 122),    # 4 Blue
    (212, 160, 23),   # 5 Yellow
    (200, 90, 0),     # 6 Orange
    (0, 0, 0),        # 7 (padding to 8 for PIL palette)
]

def build_palette_image() -> Image.Image:
    """Build a 1×1 palette image for quantization."""
    p = Image.new("P", (1, 1))
    flat = []
    for rgb in EINK_PALETTE:
        flat.extend(rgb)
    flat += [0] * (768 - len(flat))  # PIL palette is 256 RGB = 768 bytes
    p.putpalette(flat)
    return p


def screenshot_dashboard(url: str, width: int, height: int) -> Image.Image:
    """Render the dashboard in headless Chromium and return a PIL Image."""
    with sync_playwright() as p:
        browser = p.chromium.launch(
            args=[
                "--no-sandbox",
                "--disable-dev-shm-usage",
                "--disable-gpu",
                # Force exact pixel dimensions
                f"--window-size={width},{height}",
            ]
        )
        page = browser.new_page(viewport={"width": width, "height": height})
        page.goto(url, wait_until="networkidle", timeout=30_000)
        # Brief pause to let the 60s-refresh data settle
        page.wait_for_timeout(2_000)
        png_bytes = page.screenshot(full_page=False)
        browser.close()

    return Image.open(io.BytesIO(png_bytes)).convert("RGB")


def quantize_to_eink(img: Image.Image, dither: bool = False) -> Image.Image:
    """Map image pixels to the closest ACeP 7-color palette entry."""
    palette_img = build_palette_image()
    dither_mode = Image.Dither.FLOYDSTEINBERG if dither else Image.Dither.NONE
    return img.quantize(colors=7, palette=palette_img, dither=dither_mode)


def push_to_waveshare(img: Image.Image, model: str) -> None:
    """Push quantized image to Waveshare display via the epaper library."""
    try:
        # Waveshare Python library — install from their GitHub
        # https://github.com/waveshareteam/e-Paper
        import sys
        sys.path.insert(0, str(Path(__file__).parent / "waveshare_epd"))
        from waveshare_epd import epd5in65f  # adjust import for your model
        import EPD_REGISTRY

        epd_module = EPD_REGISTRY.get(model)
        if epd_module is None:
            raise ImportError(f"No Waveshare driver for model '{model}'")

        epd = epd_module.EPD()
        epd.init()
        epd.display(epd.getbuffer(img))
        epd.sleep()
    except ImportError as e:
        # Gracefully fall back to saving the image when Waveshare lib isn't installed
        out_path = Path("/tmp/eink_preview.png")
        img.convert("RGB").save(out_path)
        print(f"[waveshare] Library not found ({e}). Saved preview to {out_path}")


def run_once(url: str, width: int, height: int, model: str, dither: bool) -> None:
    print(f"Capturing {url} at {width}×{height}…")
    raw = screenshot_dashboard(url, width, height)
    quantized = quantize_to_eink(raw, dither=dither)
    push_to_waveshare(quantized, model)
    print("Display updated.")


def main() -> None:
    parser = argparse.ArgumentParser(description="E-ink dashboard refresh")
    parser.add_argument(
        "--url",
        default=os.environ.get("EINK_DASHBOARD_URL", "http://localhost:5173/eink"),
        help="URL of the dashboard page",
    )
    parser.add_argument(
        "--model",
        default=os.environ.get("EINK_MODEL", "5.65"),
        choices=list(DISPLAY_SIZES.keys()),
        help="Waveshare display size (inches)",
    )
    parser.add_argument(
        "--interval",
        type=int,
        default=int(os.environ.get("EINK_INTERVAL", "60")),
        help="Refresh interval in seconds",
    )
    parser.add_argument(
        "--once",
        action="store_true",
        help="Refresh once and exit",
    )
    parser.add_argument(
        "--dither",
        action="store_true",
        help="Apply Floyd-Steinberg dithering (smoother gradients, slower)",
    )
    args = parser.parse_args()

    width, height = DISPLAY_SIZES[args.model]

    if args.once:
        run_once(args.url, width, height, args.model, args.dither)
        return

    print(f"E-ink monitor running. Display: {args.model}\" ({width}×{height}), interval: {args.interval}s")
    while True:
        try:
            run_once(args.url, width, height, args.model, args.dither)
        except Exception as exc:
            print(f"[error] {exc}", file=sys.stderr)
        time.sleep(args.interval)


if __name__ == "__main__":
    main()
