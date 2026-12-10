#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""index.html 의 한국어 문자열(data/_nodes.json)에 영어판을 짝지어 i18n.js 와 data/i18n-pairs.json 을 만든다.

번역은 _tr.py 의 TR 목록에 _nodes.json 과 같은 순서로 적는다(원문을 다시 타이핑하지 않기 위해).
사용법: python3 _mk_i18n.py          (개수·누락 검사만)
        python3 _mk_i18n.py --write  (파일 두 개를 쓴다)
"""
from __future__ import annotations

import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent
RUNTIME = pathlib.Path("/workspace/work/tpl/i18n.js")

TITLE_EN = "Hireline — a hire is remembered by its dates"
META_EN = {
    "og:locale": "en_US",
    "og:title": "A hire is remembered by its dates",
    "og:description": "Announce 20 days before the exam, a panel of two with half from outside, fees of 10,000, 7,000 and 5,000 KRW, results then appointment, and a two-year deferral. Eight signals on a recruitment register, never sent.",
    "twitter:title": "Hireline — a hire is remembered by its dates",
    "twitter:description": "Twenty days of notice, a panel of two with half outside, fees and appointment, deferral within two years. Eight signals on the register.",
    "og:image:alt": "Hireline screen — eight signals on an open recruitment register",
}

sys.path.insert(0, str(ROOT))
from _tr import TR  # noqa: E402


def main() -> int:
    nodes = json.loads((ROOT / "data" / "_nodes.json").read_text(encoding="utf-8"))
    nodes = list(dict.fromkeys(nodes))
    if len(nodes) != len(TR):
        print(f"노드 {len(nodes)}개 · 번역 {len(TR)}개 — 개수가 다릅니다")
        for i in range(max(len(nodes), len(TR))):
            a = nodes[i] if i < len(nodes) else "(없음)"
            b = TR[i] if i < len(TR) else "(없음)"
            print(f"  {i + 1}: {a[:44]}  ||  {b[:44]}")
        return 1
    empty = [i for i, v in enumerate(TR) if not str(v).strip()]
    if empty:
        print(f"빈 번역 {len(empty)}개: {empty}")
        return 1
    pairs = dict(zip(nodes, TR))
    if "--write" not in sys.argv:
        print(f"OK — {len(pairs)} 키")
        return 0

    (ROOT / "data/i18n-pairs.json").write_text(
        json.dumps({"title": TITLE_EN, "meta": META_EN, "dict": pairs}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    body = json.dumps(pairs, ensure_ascii=False, indent=0)
    runtime_src = RUNTIME.read_text(encoding="utf-8")
    tail = runtime_src.split('  var SITE_CSS = "";', 1)[1]
    head = """/*!
 * i18n.js — KO/EN bilingual overlay, zero network requests. (i18n.template v2.1 런타임)
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Language resolution: ?lang=ko|en → localStorage i18n-lang → timezone/language.
 */
(function () {
  'use strict';

  var DICT = """ + body + """;
  var RULES = [];
  var TITLE_EN = """ + json.dumps(TITLE_EN, ensure_ascii=False) + """;
  var META_EN = """ + json.dumps(META_EN, ensure_ascii=False) + """;
  var SITE_CSS = "";""" + tail
    (ROOT / "i18n.js").write_text(head, encoding="utf-8")
    print(f"wrote i18n.js ({len(pairs)} keys) and data/i18n-pairs.json")
    return 0


if __name__ == "__main__":
    sys.exit(main())
