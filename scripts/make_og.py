#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Hireline 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
SERIF = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjo.ttf"]
MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (242, 241, 233)
CARD = (251, 250, 244)
INK = (22, 26, 24)
DEEP = (34, 68, 59)
DEEP2 = (76, 107, 98)
MUT = (71, 77, 74)
FAINT = (88, 94, 91)
RULE = (208, 209, 196)
SIGNAL = (152, 67, 31)
SIGNAL_SOFT = (247, 227, 217)

NAME = "Hireline"
SUB = "공개채용 절차 점검"
HEAD_1 = "합격은 점수로 정해지지만"
HEAD_2 = "절차는 날짜로 남는다"
CHIPS = [("12", "표본 채용"), ("8", "판정 신호"), ("24", "대장 항목"), ("0", "전송")]


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(SANS, size)


def serif(size):
    return _font(SERIF, size)


def mono(size):
    return _font(MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Hireline">\n'
    '<rect width="64" height="64" rx="13" fill="#22443b"/>\n'
    '<rect x="16" y="15" width="32" height="38" rx="3" fill="none" stroke="#dfe8e3" stroke-width="2.2"/>\n'
    '<path d="M23 27h18M23 34h18M23 41h11" stroke="#dfe8e3" stroke-width="2.2" stroke-linecap="round"/>\n'
    '<circle cx="44" cy="44" r="9" fill="#98431f"/>\n'
    '<path d="M40 44l3 3 5-6" stroke="#fbfaf4" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>\n'
    '</svg>\n'
)


def main() -> int:
    ASSETS.mkdir(parents=True, exist_ok=True)
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")

    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for y in range(0, H, 4):
        d.line([(0, y), (W, y)], fill=(236, 235, 227))
    d.ellipse([-260, -260, 520, 300], fill=(233, 234, 226))
    d.ellipse([840, -180, 1480, 320], fill=(246, 232, 226))

    d.rounded_rectangle([72, 62, 130, 120], radius=13, fill=DEEP)
    d.text((83, 77), "HL", font=sans(24), fill=(223, 232, 227))
    d.text((148, 66), NAME, font=serif(38), fill=DEEP)
    d.text((148, 112), SUB, font=sans(19), fill=FAINT)
    d.text((W - 76, 74), "the dates of a hire", font=mono(17), fill=FAINT, anchor="ra")

    d.text((74, 178), HEAD_1, font=serif(64), fill=INK)
    d.text((74, 262), HEAD_2, font=serif(72), fill=DEEP)

    body = "공고 20일·경력 10일 · 위원 2명(5급 3명) · 절반 외부 · 수수료 1만·7천·5천"
    d.text((78, 406), body, font=sans(21), fill=DEEP2)

    d.rounded_rectangle([74, 440, W - 74, 548], radius=14, fill=CARD, outline=RULE, width=1)
    x = 100
    for num, label in CHIPS:
        d.text((x, 456), num, font=serif(38), fill=DEEP)
        d.text((x, 506), label, font=sans(17), fill=FAINT)
        x += 185

    d.rounded_rectangle([W - 330, 452, W - 100, 536], radius=12, fill=SIGNAL_SOFT, outline=(214, 178, 166), width=1)
    d.text((W - 300, 462), "표본 75.7 · B", font=sans(24), fill=SIGNAL)
    d.text((W - 300, 500), "지적 17건 · 전송 0", font=sans(18), fill=MUT)

    d.text((76, 578), "changgi.github.io/hireline", font=mono(17), fill=FAINT)
    d.text((W - 76, 578), "MIT · KO/EN · 0 bytes sent", font=mono(17), fill=FAINT, anchor="ra")

    img.save(ROOT / "og.png", optimize=True)

    def icon(size: int, path: pathlib.Path):
        icon_img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        di = ImageDraw.Draw(icon_img)
        r = max(2, size // 5)
        di.rounded_rectangle([0, 0, size - 1, size - 1], radius=r, fill=DEEP + (255,))
        w = max(2, size // 22)
        pad = size * 0.25
        di.rounded_rectangle([pad, size * 0.22, size - pad, size * 0.78], radius=max(1, size // 24),
                             outline=(223, 232, 227, 255), width=w)
        for i, yy in enumerate((0.36, 0.48, 0.60)):
            di.line([(pad + size * 0.07, size * yy), (size - pad - size * (0.20 if i == 2 else 0.07), size * yy)],
                    fill=(223, 232, 227, 255), width=w)
        di.ellipse([size * 0.62, size * 0.60, size * 0.90, size * 0.88], fill=SIGNAL + (255,))
        di.line([(size * 0.68, size * 0.74), (size * 0.745, size * 0.81), (size * 0.845, size * 0.665)],
                fill=(251, 250, 244, 255), width=max(2, size // 22), joint="curve")
        icon_img.save(path)

    icon(512, ASSETS / "icon-512.png")
    icon(192, ASSETS / "icon-192.png")
    icon(180, ASSETS / "apple-touch-icon.png")
    icon(32, ASSETS / "favicon-32.png")
    print("wrote og.png, favicon.svg, icons")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
