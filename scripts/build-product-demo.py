#!/usr/bin/env python3
"""Build narrated 20–25 min product demo MP4 from real CLI transcripts + edge-tts."""
from __future__ import annotations

import json
import re
import shutil
import subprocess
import tempfile
import wave
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "videos" / "product-demo"
MEDIA_DIR = ROOT / "docs" / "media"
CHAPTERS_JSON = ROOT / "docs" / "product-demo" / "narration-chapters.json"
WORK = Path(tempfile.mkdtemp(prefix="pqc-product-demo-"))
VOICE = "en-US-AndrewNeural"
W, H = 1280, 720


def load_chapters() -> list[dict]:
    raw = json.loads(CHAPTERS_JSON.read_text(encoding="utf-8"))
    for ch in raw:
        # JSON uses null; normalize empty cmd
        if ch.get("cmd") in ("", None):
            ch["cmd"] = None
    return raw


CHAPTERS = load_chapters()


def font(size: int) -> ImageFont.ImageFont:
    for path in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ):
        if Path(path).exists():
            try:
                return ImageFont.truetype(path, size)
            except OSError:
                continue
    return ImageFont.load_default()


def wrap(text: str, width: int = 108) -> list[str]:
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


def run_capture(cmd_key: str) -> str:
    estate = "./examples/sample-estate"
    mapping = {
        "version": [
            "echo \"$ npm run pqc -- --version\"",
            "npm run pqc -- --version",
            "echo \"$ node -p \\\"require('./package.json').version\\\"\"",
            "node -p \"require('./package.json').version\"",
        ],
        "discover": [
            "echo \"$ npm run pqc -- discover --path ./examples/sample-estate\"",
            "npm run pqc -- discover --path ./examples/sample-estate 2>&1 | python3 -c \"import sys; d=sys.stdin.read(); print(d if len(d)<4500 else d[:2200]+'\\n…\\n'+d[-1800:])\"",
        ],
        "assess": [
            "echo \"$ npm run pqc -- assess --path ./examples/sample-estate\"",
            "npm run pqc -- assess --path ./examples/sample-estate 2>&1 | python3 -c \"import sys; d=sys.stdin.read(); print(d if len(d)<4500 else d[:2000]+'\\n…\\n'+d[-2000:])\"",
        ],
        "plan_report": [
            "echo \"$ npm run pqc -- plan --path ./examples/sample-estate\"",
            "npm run pqc -- plan --path ./examples/sample-estate 2>&1 | python3 -c \"import sys; d=sys.stdin.read(); print(d if len(d)<4000 else d[:1800]+'\\n…\\n'+d[-1800:])\"",
            "echo \"$ npm run pqc -- report --path ./examples/sample-estate --format html --out /tmp/pqc-report.html\"",
            "npm run pqc -- report --path ./examples/sample-estate --format html --out /tmp/pqc-report.html 2>&1",
        ],
        "cbom": [
            "echo \"$ npm run pqc -- cbom export --path ./examples/sample-estate --out /tmp/pqc-cbom.json\"",
            "npm run pqc -- cbom export --path ./examples/sample-estate --out /tmp/pqc-cbom.json 2>&1",
            "echo \"$ npm run pqc -- cbom validate --file /tmp/pqc-cbom.json\"",
            "npm run pqc -- cbom validate --file /tmp/pqc-cbom.json 2>&1",
            "echo \"$ npm run demo:discovery\"",
            "npm run demo:discovery 2>&1 | python3 -c \"import sys; d=sys.stdin.read(); print(d if len(d)<3500 else d[:1500]+'\\n…\\n'+d[-1500:])\"",
        ],
        "readiness": [
            "echo \"$ npm run demo:migration-readiness\"",
            "npm run demo:migration-readiness 2>&1",
        ],
        "assurance": [
            "echo \"$ npm run demo:migration-assurance\"",
            "npm run demo:migration-assurance 2>&1",
        ],
        "p01": [
            "echo \"$ npm run test:assurance:p0-1\"",
            "npm run test:assurance:p0-1 2>&1 | tail -40",
        ],
        "intelligence": [
            "echo \"$ npm run demo:intelligence\"",
            "npm run demo:intelligence 2>&1",
            "echo",
            "echo \"$ npm run pqc -- assess --path ./examples/sample-estate | (summary only)\"",
            "npm run pqc -- assess --path ./examples/sample-estate 2>&1 | python3 -c \"import sys,json,re; d=sys.stdin.read(); print(d if len(d)<2500 else d[:1200]+'\\n…\\n'+d[-1000:])\"",
            "echo",
            "echo 'CRI-RI lab only · CRI-00 EXTERNAL_HOLD · not org-authoritative CONFIRMED'",
        ],
        "suite": [
            "echo \"$ npm test\"",
            "npm test 2>&1 | tail -30",
            "echo",
            "echo 'Honesty: SoftHSM≠HSM · mock≠live · KATs≠FIPS · synthetic≠production'",
            "echo 'P0.1 IR = PASS_WITH_LIMITATIONS only · not self-approved'",
        ],
    }
    script = " && ".join(mapping[cmd_key])
    proc = subprocess.run(
        ["bash", "-lc", script],
        cwd=ROOT,
        capture_output=True,
        text=True,
        check=False,
    )
    body = (proc.stdout or "") + (("\n" + proc.stderr) if proc.stderr else "")
    header = f"=== chapter command: {cmd_key} (exit {proc.returncode}) ===\n"
    return header + body


def tts(text: str, out_mp3: Path) -> float:
    """Generate narration; return duration seconds."""
    import time

    edge = shutil.which("edge-tts") or str(Path.home() / ".local/bin/edge-tts")
    # Write text to file to avoid shell/arg metacharacter issues in long narration.
    txt = out_mp3.with_suffix(".txt")
    txt.write_text(text, encoding="utf-8")
    last_err: subprocess.CalledProcessError | None = None
    for attempt in range(1, 6):
        try:
            subprocess.run(
                [
                    edge,
                    "--voice",
                    VOICE,
                    "--rate=-20%",
                    "--file",
                    str(txt),
                    "--write-media",
                    str(out_mp3),
                ],
                check=True,
                capture_output=True,
                text=True,
            )
            last_err = None
            break
        except subprocess.CalledProcessError as exc:
            last_err = exc
            print(
                f"[demo] TTS attempt {attempt} failed: {(exc.stderr or '')[:300]}",
                flush=True,
            )
            time.sleep(2 * attempt)
    if last_err is not None:
        raise last_err
    time.sleep(1.0)
    # Convert to wav for duration + ffmpeg friendliness
    wav = out_mp3.with_suffix(".wav")
    subprocess.run(
        ["ffmpeg", "-y", "-i", str(out_mp3), str(wav)],
        check=True,
        capture_output=True,
    )
    with wave.open(str(wav), "rb") as w:
        frames = w.getnframes()
        rate = w.getframerate()
        dur = frames / float(rate)
    return dur


def title_card(path: Path, title: str, subtitle: str, footer: str = "Synthetic lab · not FIPS · not certification") -> None:
    img = Image.new("RGB", (W, H), (11, 18, 32))
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, 8], fill=(45, 212, 191))
    d.text((64, 220), "PQC Migrate", fill=(45, 212, 191), font=font(28))
    d.text((64, 280), title, fill=(236, 254, 255), font=font(40))
    d.text((64, 350), subtitle, fill=(148, 163, 184), font=font(22))
    d.text((64, 640), footer, fill=(100, 116, 139), font=font(16))
    img.save(path)


def terminal_frame(path: Path, lines: list[str], header: str) -> None:
    img = Image.new("RGB", (W, H), (12, 16, 22))
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, 40], fill=(20, 28, 36))
    d.text((24, 10), header[:90], fill=(45, 212, 191), font=font(16))
    y = 56
    mono = font(17)
    for line in lines:
        color = (220, 230, 240)
        if line.startswith("$") or line.startswith("==="):
            color = (45, 212, 191)
        if "PASS" in line or '"ok": true' in line or "passed" in line.lower():
            color = (120, 220, 160)
        if "FAIL" in line or "Refusing" in line or "unavailable" in line or "Honesty" in line:
            color = (251, 191, 36)
        d.text((24, y), line[:110], fill=color, font=mono)
        y += 22
        if y > H - 24:
            break
    img.save(path)


def make_slideshow(frames: list[Path], durations: list[float], out_mp4: Path, audio: Path) -> None:
    lst = WORK / f"{out_mp4.stem}-frames.txt"
    with lst.open("w", encoding="utf-8") as f:
        for fp, dur in zip(frames, durations):
            f.write(f"file '{fp}'\n")
            f.write(f"duration {dur:.3f}\n")
        f.write(f"file '{frames[-1]}'\n")
    silent = WORK / f"{out_mp4.stem}-silent.mp4"
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(lst),
            "-vf",
            "fps=30,format=yuv420p",
            "-movflags",
            "+faststart",
            str(silent),
        ],
        check=True,
        capture_output=True,
    )
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(silent),
            "-i",
            str(audio),
            "-c:v",
            "libx264",
            "-preset",
            "medium",
            "-crf",
            "28",
            "-c:a",
            "aac",
            "-b:a",
            "96k",
            "-shortest",
            "-movflags",
            "+faststart",
            str(out_mp4),
        ],
        check=True,
        capture_output=True,
    )


def build_chapter(ch: dict) -> tuple[Path, float, str]:
    cid = ch["id"]
    print(f"[demo] chapter {cid}: {ch['title']}", flush=True)
    mp3 = WORK / f"{cid}.mp3"
    dur = tts(ch["narration"], mp3)
    wav = mp3.with_suffix(".wav")

    # Ensure minimum pacing: pad short chapters to keep total ~20+ min if needed later
    frames: list[Path] = []
    durs: list[float] = []

    title = WORK / f"{cid}-title.png"
    title_card(title, ch["title"], ch["subtitle"])
    title_hold = min(4.0, max(2.0, dur * 0.18))
    frames.append(title)
    durs.append(title_hold)

    remaining = max(0.5, dur - title_hold)
    if ch["cmd"]:
        transcript = run_capture(ch["cmd"])
        (WORK / f"{cid}.txt").write_text(transcript, encoding="utf-8")
        lines = wrap(transcript)
        visible = 28
        # Build scrolling frames spanning remaining audio
        step = max(1, (len(lines) - visible + 1) // max(1, int(remaining * 2)))
        starts = list(range(0, max(1, len(lines) - visible + 1), step))
        if not starts:
            starts = [0]
        per = remaining / len(starts)
        for i, start in enumerate(starts):
            fp = WORK / f"{cid}-f{i:04d}.png"
            terminal_frame(
                fp,
                lines[start : start + visible],
                f"pqc-migrate · {ch['title']}",
            )
            frames.append(fp)
            durs.append(per)
    else:
        # Hold title / honesty style card for rest of narration
        hold = WORK / f"{cid}-hold.png"
        title_card(
            hold,
            ch["title"],
            ch["subtitle"],
            "Local-first · synthetic fixtures · honesty invariants apply",
        )
        frames.append(hold)
        durs.append(remaining)

    out = WORK / f"{cid}.mp4"
    make_slideshow(frames, durs, out, wav)
    # Measure actual
    probe = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(out),
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    actual = float(probe.stdout.strip())
    return out, actual, ch["title"]


def write_srt(entries: list[tuple[float, float, str]], path: Path) -> None:
    def ts(sec: float) -> str:
        h = int(sec // 3600)
        m = int((sec % 3600) // 60)
        s = int(sec % 60)
        ms = int((sec - int(sec)) * 1000)
        return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"

    lines = []
    for i, (start, end, text) in enumerate(entries, 1):
        lines.append(str(i))
        lines.append(f"{ts(start)} --> {ts(end)}")
        lines.append(text)
        lines.append("")
    path.write_text("\n".join(lines), encoding="utf-8")


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    MEDIA_DIR.mkdir(parents=True, exist_ok=True)

    parts: list[Path] = []
    srt_entries: list[tuple[float, float, str]] = []
    t = 0.0
    for ch in CHAPTERS:
        mp4, dur, title = build_chapter(ch)
        parts.append(mp4)
        srt_entries.append((t, t + dur, title))
        t += dur

    if t < 15 * 60:
        raise SystemExit(
            f"Narrated duration {t:.1f}s is under 15 minutes — expand "
            f"docs/product-demo/narration-chapters.json (no silent padding)."
        )
    if t > 30 * 60 + 30:
        print(f"[demo] WARNING: duration {t:.1f}s exceeds ~30 min target", flush=True)

    concat_list = WORK / "concat.txt"
    with concat_list.open("w", encoding="utf-8") as f:
        for p in parts:
            f.write(f"file '{p}'\n")

    final = OUT_DIR / "pqc-migrate-product-demo.mp4"
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(concat_list),
            "-c",
            "copy",
            str(final),
        ],
        check=True,
        capture_output=True,
    )

    # Re-encode once for consistent moov + size
    final_opt = OUT_DIR / "pqc-migrate-product-demo.opt.mp4"
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(final),
            "-c:v",
            "libx264",
            "-preset",
            "medium",
            "-crf",
            "28",
            "-c:a",
            "aac",
            "-b:a",
            "96k",
            "-movflags",
            "+faststart",
            str(final_opt),
        ],
        check=True,
        capture_output=True,
    )
    final_opt.replace(final)

    probe = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration,size",
            "-of",
            "json",
            str(final),
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    meta = json.loads(probe.stdout)
    duration = float(meta["format"]["duration"])
    size = int(meta["format"]["size"])

    srt_path = OUT_DIR / "pqc-migrate-product-demo.srt"
    write_srt(srt_entries, srt_path)

    thumb = OUT_DIR / "thumbnail.jpg"
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-ss",
            "5",
            "-i",
            str(final),
            "-frames:v",
            "1",
            "-q:v",
            "3",
            str(thumb),
        ],
        check=True,
        capture_output=True,
    )

    # Short preview GIF from first ~12s of readiness-ish middle if long; else first 8s
    preview = MEDIA_DIR / "product-demo-preview.gif"
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-ss",
            str(min(90, duration * 0.35)),
            "-t",
            "8",
            "-i",
            str(final),
            "-vf",
            "fps=6,scale=640:-1:flags=lanczos",
            "-loop",
            "0",
            str(preview),
        ],
        check=True,
        capture_output=True,
    )

    duration_txt = OUT_DIR / "PRODUCT-DEMO-DURATION.txt"
    duration_txt.write_text(
        f"duration_seconds={duration:.3f}\n"
        f"duration_hms={int(duration//3600):02d}:{int((duration%3600)//60):02d}:{int(duration%60):02d}\n"
        f"size_bytes={size}\n"
        f"size_mib={size/1024/1024:.2f}\n"
        f"file={final.relative_to(ROOT)}\n"
        f"srt={srt_path.relative_to(ROOT)}\n"
        f"thumbnail={thumb.relative_to(ROOT)}\n"
        f"preview_gif={preview.relative_to(ROOT)}\n"
        f"playable=true\n"
        f"self_approved=false\n",
        encoding="utf-8",
    )

    video_md = OUT_DIR / "VIDEO.md"
    # If too large for comfortable git (>45 MiB), keep pointer + copy to store media
    size_mib = size / 1024 / 1024
    host_note = "In-repo under videos/product-demo/."
    if size_mib > 45:
        host_note = (
            "Binary may exceed comfortable git size; prefer Git LFS or release attachment. "
            "Pointer file kept; also mirrored to Project store media when packaged."
        )
    video_md.write_text(
        "# Product demo video\n\n"
        f"- File: `pqc-migrate-product-demo.mp4`\n"
        f"- Duration: **{duration/60:.2f} minutes** ({duration:.1f}s)\n"
        f"- Size: **{size_mib:.1f} MiB**\n"
        f"- Subtitles: `pqc-migrate-product-demo.srt`\n"
        f"- Thumbnail: `thumbnail.jpg`\n"
        f"- Preview GIF: `docs/media/product-demo-preview.gif`\n"
        f"- Hosting note: {host_note}\n"
        f"- **Not self-approved** — independent review is separate.\n",
        encoding="utf-8",
    )

    meta_json = OUT_DIR / "capture-meta.json"
    meta_json.write_text(
        json.dumps(
            {
                "duration_seconds": duration,
                "size_bytes": size,
                "chapters": [{"id": c["id"], "title": c["title"]} for c in CHAPTERS],
                "self_approved": False,
            },
            indent=2,
        )
        + "\n",
        encoding="utf-8",
    )

    print(f"[demo] DONE duration={duration:.1f}s size_mib={size_mib:.1f} -> {final}")
    # Cleanup work dir
    shutil.rmtree(WORK, ignore_errors=True)


if __name__ == "__main__":
    main()
