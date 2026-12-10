#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""라이브 실조작 검증 — https://changgi.github.io/hireline/ 에서 직접 눌러 확인하고 1920 대표 화면을 저장한다.

사용법: python3 scripts/live_check.py [URL] [--shots DIR]
"""
from __future__ import annotations

import argparse
import os
import pathlib
import re
import sys

for cand in (pathlib.Path("/workspace/pwlibs"), pathlib.Path.home() / "pwlibs"):
    if cand.exists():
        os.environ["LD_LIBRARY_PATH"] = str(cand) + ":" + os.environ.get("LD_LIBRARY_PATH", "")
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))

import sandbox_browser as sb  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

HANGUL = re.compile(r"[\uac00-\ud7af]")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("url", nargs="?", default="https://changgi.github.io/hireline/")
    ap.add_argument("--shots", default="snapshots")
    args = ap.parse_args()
    url = args.url.rstrip("/") + "/"
    shots = pathlib.Path(args.shots)
    shots.mkdir(parents=True, exist_ok=True)

    results: list[tuple[str, bool, str]] = []
    errors: list[str] = []

    def check(name, ok, detail=""):
        results.append((name, bool(ok), detail))
        print(("  ✓ " if ok else "  ✗ ") + name + (f" — {detail}" if detail else ""))

    with sync_playwright() as p:
        b = sb.launch(p, attempts=5, retry_wait=(0.5, 1.0, 2.0, 3.0))
        ctx = b.new_context(viewport={"width": 1920, "height": 1080}, accept_downloads=True)
        page = ctx.new_page()
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))
        resp = page.goto(url, wait_until="load", timeout=45000)
        page.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=30000)
        check("응답 200", resp is not None and resp.status == 200, str(resp.status if resp else "none"))
        check("표본 75.7 · B", page.inner_text("#score") == "75.7" and page.inner_text("#grade") == "B", page.inner_text("#score"))
        check("지적 17건", page.locator("#findings li").count() == 17, str(page.locator("#findings li").count()))
        check("여덟 신호", page.locator("#axis-bars .axis").count() == 8)
        check("단계 판", page.locator("#stage-grid .qrow").count() == 12)
        check("묶음표", page.locator("#dist-table tbody tr").count() == 2)
        check("보고서 5문장", page.locator("#report-body li").count() == 5)
        page.screenshot(path=str(shots / "live-1920-ko.png"), full_page=True)
        page.click("#sample-clean")
        page.wait_for_function("document.querySelector('#score').textContent.trim() === '100.0'", timeout=20000)
        check("맞게 선 표본 100.0", page.inner_text("#score") == "100.0", page.inner_text("#score"))
        page.screenshot(path=str(shots / "live-clean-1920-ko.png"), full_page=True)

        page2 = ctx.new_page()
        page2.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page2.on("pageerror", lambda e: errors.append(str(e)))
        page2.goto(url + "?lang=en", wait_until="load", timeout=45000)
        page2.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=30000)
        body = page2.inner_text("body")
        ratio = len(HANGUL.findall(body)) / max(1, len(re.findall(r"[A-Za-z\uac00-\ud7af]", body)))
        check("영문판 한글 0.001 미만", ratio < 0.001, f"{ratio:.4f}")
        check("영문 표본 75.7", page2.inner_text("#score") == "75.7", page2.inner_text("#score"))
        check("영문판 lang=en", page2.evaluate("document.documentElement.lang") == "en")
        page2.screenshot(path=str(shots / "live-1920-en.png"), full_page=True)

        m = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        mp = m.new_page()
        mp.goto(url, wait_until="load")
        mp.wait_for_timeout(1500)
        over = mp.evaluate("() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - window.innerWidth")
        check("390px 넘침 0", over <= 0, f"{over}px")
        check("콘솔 0", len(errors) == 0, "; ".join(errors[:2]))
        b.close()

    ok = sum(1 for _, passed, _ in results if passed)
    print(f"\n{ok}/{len(results)} 통과")
    return 0 if ok == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())
