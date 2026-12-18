#!/usr/bin/env python3
"""Take a poster still from one of the show's videos.

Every episode and weekly preview gets its own poster, a real frame from the video, so
the hub does not show one picture over and over. Chromium decodes the MP4 (the same
browser the show QA scripts use), so no ffmpeg is needed.

    # 1. look at twelve candidate frames, evenly spaced:
    python3 scripts/extract_show_poster.py public/show/previews/2026-week-10.mp4 --sheet /tmp/week10-sheet.jpg
    # 2. take the one you want (seconds) and save it:
    python3 scripts/extract_show_poster.py public/show/previews/2026-week-10.mp4 --at 188 --out public/show/posters/week-10.webp

The burned-in caption bar along the bottom is cropped off. The picture keeps the full width
(1280x640, 2:1, which also suits link previews); trimming the sides clipped on-screen text. Then set `poster` in
app/show/catalog.ts. See docs/SHOW_HUB.md.
"""
from __future__ import annotations

import argparse
import asyncio
import base64
import http.server
import io
import os
import re
import threading
from pathlib import Path

from PIL import Image, ImageDraw
from playwright.async_api import async_playwright

CAPTION_BAR = 80  # pixels of burned-in captions to cut from the bottom of a 1280x720 frame


class RangeHandler(http.server.SimpleHTTPRequestHandler):
    """Static server with byte ranges, which the browser needs in order to seek."""

    def send_head(self):
        path = self.translate_path(self.path)
        if os.path.isdir(path) or not os.path.exists(path):
            return super().send_head()
        size = os.path.getsize(path)
        f = open(path, "rb")
        rng = self.headers.get("Range")
        if rng:
            a, b = re.match(r"bytes=(\d*)-(\d*)", rng).groups()
            start = int(a) if a else size - int(b)
            end = int(b) if (a and b) else size - 1
            self.send_response(206)
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
            self.send_header("Content-Length", str(end - start + 1))
            f.seek(start)
            self._left = end - start + 1
        else:
            self.send_response(200)
            self.send_header("Content-Length", str(size))
            self._left = size
        self.send_header("Content-Type", self.guess_type(path))
        self.send_header("Accept-Ranges", "bytes")
        self.end_headers()
        return f

    def copyfile(self, src, dst):
        left = self._left
        while left > 0:
            chunk = src.read(min(65536, left))
            if not chunk:
                break
            try:
                dst.write(chunk)
            except BrokenPipeError:
                break
            left -= len(chunk)

    def log_message(self, *args):
        pass


JS = """async ([src, times, count]) => {
  const v = document.createElement('video'); v.muted = true; v.preload = 'auto'; v.src = src;
  await new Promise((ok, err) => { v.onloadedmetadata = ok; v.onerror = () => err(new Error('cannot decode ' + src)); });
  const ts = times.length ? times : Array.from({length: count}, (_, i) => v.duration * (i + 1) / (count + 1));
  const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight;
  const g = c.getContext('2d'); const out = [];
  for (const t of ts) {
    await new Promise(ok => { v.onseeked = ok; v.currentTime = t; });
    await new Promise(r => setTimeout(r, 250));
    g.drawImage(v, 0, 0); out.push([t, c.toDataURL('image/png')]);
  }
  return {w: v.videoWidth, h: v.videoHeight, out};
}"""


def trim(im: Image.Image) -> Image.Image:
    w, h = im.size
    bar = round(CAPTION_BAR * h / 720)
    return im.crop((0, 0, w, h - bar))  # full width: side crops clipped on-screen text


async def grab(video: Path, times: list[float], count: int) -> list[tuple[float, Image.Image]]:
    root = video.resolve().parent
    handler = lambda *a, **k: RangeHandler(*a, directory=str(root), **k)  # noqa: E731
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    port = server.server_address[1]
    try:
        async with async_playwright() as pw:
            browser = await pw.chromium.launch()
            page = await browser.new_page()
            await page.goto(f"http://127.0.0.1:{port}/{video.name}")  # any same-origin page will do
            res = await page.evaluate(JS, [f"http://127.0.0.1:{port}/{video.name}", times, count])
            await browser.close()
    finally:
        server.shutdown()
    return [(t, Image.open(io.BytesIO(base64.b64decode(d.split(",")[1]))).convert("RGB")) for t, d in res["out"]]


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video", type=Path)
    ap.add_argument("--at", type=float, action="append", help="seconds into the video (repeatable with --sheet)")
    ap.add_argument("--out", type=Path, help="where to save the poster (.webp)")
    ap.add_argument("--sheet", type=Path, help="write a contact sheet of 12 candidate frames here")
    args = ap.parse_args()

    if args.sheet:
        frames = asyncio.run(grab(args.video, [], 12))
        w, h = 320, 180
        sheet = Image.new("RGB", (w * 3, h * 4), "black")
        for i, (t, im) in enumerate(frames):
            tile = im.resize((w, h))
            ImageDraw.Draw(tile).text((4, 4), f"{int(t)}s", fill="yellow")
            sheet.paste(tile, ((i % 3) * w, (i // 3) * h))
        args.sheet.parent.mkdir(parents=True, exist_ok=True)
        sheet.save(args.sheet, quality=85)
        print(f"  -> {args.sheet}: 12 frames; pick a time, then rerun with --at SECONDS --out PATH.webp")
        return
    if not args.at or not args.out:
        ap.error("give --sheet to browse, or --at SECONDS and --out PATH")
    (_, im), = asyncio.run(grab(args.video, [args.at[0]], 0))
    poster = trim(im)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    poster.save(args.out, "WEBP", quality=82, method=6)
    print(f"  -> {args.out}: {poster.size[0]}x{poster.size[1]}, {args.out.stat().st_size // 1024} KiB")


if __name__ == "__main__":
    main()
