#!/usr/bin/env python3
"""
E-ink display refresh script for Raspberry Pi.
Supports a physical button to cycle through views.

Architecture:
  Mac runs: `npm run dev` (Vite, port 5173) + `cd server && npm run dev` (API, port 3001)
  Pi runs:  this script, which screenshots the dashboard and pushes to the e-ink display

Button wiring (single push button, NO external resistor needed):
  ┌─────────────────────────────────┐
  │  Pi GPIO17 (pin 11) ──┐         │
  │                       [button]  │
  │  Pi GND     (pin 9)  ──┘        │
  └─────────────────────────────────┘
  Uses the Pi's internal pull-up. Button press pulls GPIO17 LOW.

Usage:
  python refresh.py [--url http://mac.local:5173] [--model 7.3] [--interval 60]
  python refresh.py --once          # single refresh and exit
  python refresh.py --no-button     # disable GPIO button (e.g. when testing without Pi)

Setup:
  pip install -r requirements.txt
  playwright install chromium
"""

import argparse, sys, time, os, threading, requests
from pathlib import Path

try:
    from playwright.sync_api import sync_playwright
    from PIL import Image
    import io
except ImportError:
    print("pip install -r requirements.txt && playwright install chromium")
    sys.exit(1)

# ── Display sizes ─────────────────────────────────────────────────────────────

DISPLAY_SIZES = {
    "4.01": (640, 400),
    "5.65": (600, 448),
    "7.3":  (800, 480),
    "10.3": (1872, 1404),
    "13.3": (1600, 1200),
}

# ACeP 7-colour palette (matches the React CSS colours)
EINK_PALETTE = [
    (0,   0,   0),    # 0 Black
    (255, 255, 255),  # 1 White
    (196, 30,  58),   # 2 Red
    (45,  106, 45),   # 3 Green
    (26,  58,  122),  # 4 Blue
    (212, 160, 23),   # 5 Yellow / Amber
    (200, 90,  0),    # 6 Orange
    (0,   0,   0),    # 7 Padding
]

# ── Palette quantization ──────────────────────────────────────────────────────

def _palette_image() -> Image.Image:
    p = Image.new("P", (1, 1))
    flat = []
    for rgb in EINK_PALETTE:
        flat.extend(rgb)
    flat += [0] * (768 - len(flat))
    p.putpalette(flat)
    return p

PAL = _palette_image()

def quantize(img: Image.Image, dither: bool = False) -> Image.Image:
    dmode = Image.Dither.FLOYDSTEINBERG if dither else Image.Dither.NONE
    return img.convert("RGB").quantize(colors=7, palette=PAL, dither=dmode)

# ── Waveshare driver ──────────────────────────────────────────────────────────

def push_to_display(img: Image.Image, model: str) -> None:
    try:
        sys.path.insert(0, str(Path(__file__).parent / "waveshare_epd"))
        # Import the correct driver for your display size.
        # Rename the import below to match your model:
        #   5.65"  →  from waveshare_epd import epd5in65f  as epd_mod
        #   7.3"   →  from waveshare_epd import epd7in3f   as epd_mod
        #   4.01"  →  from waveshare_epd import epd4in01f  as epd_mod
        driver_map = {
            "4.01": "epd4in01f",
            "5.65": "epd5in65f",
            "7.3":  "epd7in3f",
        }
        mod_name = driver_map.get(model)
        if not mod_name:
            raise ImportError(f"No driver for model {model}")
        import importlib
        epd_module = importlib.import_module(mod_name)
        epd = epd_module.EPD()
        epd.init()
        epd.display(epd.getbuffer(img))
        epd.sleep()
    except ImportError as e:
        out = Path("/tmp/eink_preview.png")
        img.convert("RGB").save(out)
        print(f"[display] Waveshare lib not found ({e}). Saved → {out}")

# ── Screenshot ────────────────────────────────────────────────────────────────

def screenshot(url: str, width: int, height: int) -> Image.Image:
    with sync_playwright() as p:
        browser = p.chromium.launch(args=[
            "--no-sandbox",
            "--disable-dev-shm-usage",
            "--disable-gpu",
            f"--window-size={width},{height}",
        ])
        page = browser.new_page(viewport={"width": width, "height": height})
        page.goto(url, wait_until="networkidle", timeout=30_000)
        page.wait_for_timeout(2_000)
        png = page.screenshot(full_page=False)
        browser.close()
    return Image.open(io.BytesIO(png)).convert("RGB")

# ── View management ───────────────────────────────────────────────────────────

def get_active_view(api_base: str) -> str:
    """Ask the server which view is currently active."""
    try:
        r = requests.get(f"{api_base}/api/view", timeout=3)
        return r.json().get("view", "dashboard")
    except Exception:
        return "dashboard"

def build_url(dashboard_base: str, api_base: str, theme: str) -> str:
    """Construct the full dashboard URL for the active view."""
    view = get_active_view(api_base)
    params = f"view={view}"
    if view == "dashboard":
        params += f"&theme={theme}"
    return f"{dashboard_base}/eink?{params}"

# ── GPIO button ───────────────────────────────────────────────────────────────

def start_button_listener(api_base: str, gpio_pin: int = 17) -> None:
    """
    Listen for a physical button press on GPIO pin (default: GPIO17).
    Short press  (<1 s) → cycle to next view
    Long press   (≥1 s) → start/pause Pomodoro
    Runs in a background daemon thread.
    """
    try:
        import RPi.GPIO as GPIO  # type: ignore
    except ImportError:
        print("[button] RPi.GPIO not available — button disabled. (Normal on non-Pi hardware.)")
        return

    GPIO.setmode(GPIO.BCM)
    GPIO.setup(gpio_pin, GPIO.IN, pull_up_down=GPIO.PUD_UP)

    DEBOUNCE   = 0.05   # s — ignore bounces shorter than this
    LONG_PRESS = 1.0    # s — threshold for long press

    def _loop():
        while True:
            # Wait for falling edge (button pressed)
            GPIO.wait_for_edge(gpio_pin, GPIO.FALLING)
            t0 = time.time()
            time.sleep(DEBOUNCE)
            if GPIO.input(gpio_pin) != GPIO.LOW:
                continue  # spurious

            # Wait for release
            while GPIO.input(gpio_pin) == GPIO.LOW:
                time.sleep(0.01)
            held = time.time() - t0

            if held >= LONG_PRESS:
                # Long press → start/pause Pomodoro
                print("[button] Long press → Pomodoro start/pause")
                try:
                    # If running, pause; if idle/paused, start
                    r = requests.get(f"{api_base}/api/pomodoro", timeout=2).json()
                    if r.get("status") == "running":
                        requests.post(f"{api_base}/api/pomodoro/pause", timeout=2)
                    else:
                        requests.post(f"{api_base}/api/pomodoro/start", timeout=2)
                except Exception as e:
                    print(f"[button] Error: {e}")
            else:
                # Short press → cycle view
                print("[button] Short press → cycle view")
                try:
                    requests.post(f"{api_base}/api/view/cycle", timeout=2)
                except Exception as e:
                    print(f"[button] Error: {e}")

            time.sleep(DEBOUNCE)

    t = threading.Thread(target=_loop, daemon=True)
    t.start()
    print(f"[button] Listening on GPIO{gpio_pin}  (short=cycle view, long=Pomodoro start/pause)")

# ── Refresh loop ──────────────────────────────────────────────────────────────

def refresh_once(dashboard_base: str, api_base: str, theme: str,
                 width: int, height: int, model: str, dither: bool) -> None:
    url = build_url(dashboard_base, api_base, theme)
    print(f"[refresh] {url}")
    raw  = screenshot(url, width, height)
    img  = quantize(raw, dither=dither)
    push_to_display(img, model)
    print("[refresh] Done.")

def main() -> None:
    parser = argparse.ArgumentParser(description="E-ink dashboard refresh")
    parser.add_argument("--url",       default=os.environ.get("EINK_DASHBOARD_URL", "http://localhost:5173"),
                        help="Base URL of the Vite dev server (no path)")
    parser.add_argument("--api",       default=os.environ.get("EINK_API_URL", "http://localhost:3001"),
                        help="Base URL of the Express API server")
    parser.add_argument("--model",     default=os.environ.get("EINK_MODEL", "7.3"),
                        choices=list(DISPLAY_SIZES.keys()))
    parser.add_argument("--theme",     default=os.environ.get("EINK_THEME", "swiss"),
                        choices=["swiss", "solari", "mission"])
    parser.add_argument("--interval",  type=int, default=int(os.environ.get("EINK_INTERVAL", "60")))
    parser.add_argument("--gpio-pin",  type=int, default=17, help="BCM GPIO pin for the button")
    parser.add_argument("--once",      action="store_true")
    parser.add_argument("--no-button", action="store_true", help="Disable GPIO button listener")
    parser.add_argument("--dither",    action="store_true")
    args = parser.parse_args()

    w, h = DISPLAY_SIZES[args.model]

    if not args.no_button:
        start_button_listener(args.api, args.gpio_pin)

    if args.once:
        refresh_once(args.url, args.api, args.theme, w, h, args.model, args.dither)
        return

    print(f"E-ink monitor  display={args.model}\" ({w}×{h})  interval={args.interval}s  theme={args.theme}")
    while True:
        try:
            refresh_once(args.url, args.api, args.theme, w, h, args.model, args.dither)
        except Exception as e:
            print(f"[error] {e}", file=sys.stderr)
        time.sleep(args.interval)

if __name__ == "__main__":
    main()
