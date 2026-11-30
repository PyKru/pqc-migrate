#!/usr/bin/env python3
"""Render a scrolling terminal-style MP4/GIF from a real CLI transcript."""
from __future__ import annotations

import argparse
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


def load_font(size: int) -> ImageFont.ImageFont:
    for path in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationMono-Regular.ttf",
        "/usr/share/fonts/X11/misc/9x15.pcf.gz",
    ):
        p = Path(path)
        if p.exists():
            try:
                return ImageFont.truetype(str(p), size)
            except OSError:
                continue
    return ImageFont.load_default()


def wrap_lines(text: str, width: int = 100) -> list[str]:
    out: list[str] = []
    for raw in text.splitlines():
        if len(raw) <= width:
            out.append(raw)
            continue
        while len(raw) > width:
            out.append(raw[:width])
            raw = raw[width:]
        if raw:
            out.append(raw)
    return out or [""]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--transcript", required=True)
    ap.add_argument("--out-mp4", required=True)
    ap.add_argument("--out-gif", required=True)
    ap.add_argument("--width", type=int, default=1280)
    ap.add_argument("--height", type=int, default=720)
    args = ap.parse_args()

    lines = wrap_lines(Path(args.transcript).read_text(encoding="utf-8", errors="replace"))
    font = load_font(18)
    visible = 28
    pad = 24
    bg = (12, 16, 22)
    fg = (220, 230, 240)
    accent = (80, 200, 160)
    muted = (120, 140, 160)

    frames_dir = Path(tempfile.mkdtemp(prefix="pqc-demo-frames-"))
    frame_paths: list[Path] = []

    # Title card
    for i in range(24):
        img = Image.new("RGB", (args.width, args.height), bg)
        d = ImageDraw.Draw(img)
        d.text((pad, args.height // 2 - 40), "PQC Migrate 0.1.0", fill=accent, font=load_font(36))
        d.text(
            (pad, args.height // 2 + 10),
            "Migration intelligence & assurance — real CLI output",
            fill=fg,
            font=load_font(22),
        )
        d.text(
            (pad, args.height // 2 + 50),
            "Synthetic fixtures · not FIPS · not third-party attestation",
            fill=muted,
            font=load_font(16),
        )
        fp = frames_dir / f"t{i:04d}.png"
        img.save(fp)
        frame_paths.append(fp)

    step = 2
    for start in range(0, max(1, len(lines) - visible + 1), step):
        window = lines[start : start + visible]
        img = Image.new("RGB", (args.width, args.height), bg)
        d = ImageDraw.Draw(img)
        d.rectangle([0, 0, args.width, 36], fill=(20, 28, 36))
        d.text((pad, 8), "pqc-migrate — assurance demo capture", fill=accent, font=load_font(16))
        y = 48
        for line in window:
            color = accent if line.startswith("$") or line.startswith("===") else fg
            if "PASS" in line or '"ok": true' in line or "passed" in line.lower():
                color = (120, 220, 160)
            if "FAIL" in line or "Refusing" in line or "unavailable" in line:
                color = (240, 180, 100)
            d.text((pad, y), line[:110], fill=color, font=font)
            y += 22
        fp = frames_dir / f"f{start:05d}.png"
        img.save(fp)
        frame_paths.append(fp)

    # Hold last frame
    if frame_paths:
        last = frame_paths[-1]
        for i in range(18):
            hold = frames_dir / f"h{i:04d}.png"
            hold.write_bytes(last.read_bytes())
            frame_paths.append(hold)

    list_file = frames_dir / "frames.txt"
    with list_file.open("w", encoding="utf-8") as f:
        for fp in frame_paths:
            f.write(f"file '{fp}'\n")
            f.write("duration 0.12\n")
        f.write(f"file '{frame_paths[-1]}'\n")

    mp4 = Path(args.out_mp4)
    gif = Path(args.out_gif)
    mp4.parent.mkdir(parents=True, exist_ok=True)

    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(list_file),
            "-vf",
            "fps=10,format=yuv420p",
            "-movflags",
            "+faststart",
            str(mp4),
        ],
        check=True,
        capture_output=True,
    )
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(mp4),
            "-vf",
            "fps=8,scale=960:-1:flags=lanczos",
            "-loop",
            "0",
            str(gif),
        ],
        check=True,
        capture_output=True,
    )
    print(f"frames={len(frame_paths)} mp4={mp4} gif={gif}")


if __name__ == "__main__":
    main()
