/*!
 * rating.js — 근무성적평정(근평) 대장의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES·STAGES·classifyRow·rowVerdict·stageOf·distOf 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 다음이다.
 *  · 「공무원 성과평가 등에 관한 규정」(대통령령, 시행 2026. 7. 1.) 제12조는 5급 이하 공무원 등의 근무성적평정을
 *    근무성적평가로 하도록 정하고, 제13조는 평가자와 확인자를, 제14조제3항은 직급별 평가단위를 정한다.
 *  · 같은 규정 제16조제3항·제18조제5항은 평가등급을 3개 이상으로 하되 최상위 등급 인원을 상위 20퍼센트,
 *    최하위 등급 인원을 하위 10퍼센트의 비율로 분포하도록 정한다. 소속 장관이 필요하다고 인정하면
 *    그 비율을 달리 정할 수 있다(단서).
 *  · 제17조제1항은 평가 대상 기간 중 실제 근무 기간이 1개월 미만이면 근무성적평가를 실시하지 않는다.
 *  · 제18조제4항은 근무성적평가 점수의 총점을 70점 만점으로, 제18조제2항은 위원회를 5명 이상(상급자가
 *    부족하면 2명 이상)으로 정한다. 제21조는 평정 결과의 공개와 확인자에 대한 이의신청, 위원회에 대한
 *    조정신청을 정한다.
 *
 * 이 도구는 대장에 적힌 값만 셉니다. 근무성적을 다시 매기거나 승진·성과급의 당부를 판정하지 않으며,
 * 개인의 능력이나 담당자의 책임을 평가하지 않습니다. 기관이 정한 평가단위·등급 수·분포비율이 있으면
 * 그 값이 우선이고, 낮은 점수는 “이 대장으로는 평정 절차와 분포가 확인되지 않는다”는 뜻입니다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-10";
export const TODAY = Date.UTC(2026, 11, 10);

export const LIMITS = {
  top: 0.2,
  bottom: 0.1,
  unitMin: 5,
  unitShort: 2,
  scoreMax: 70,
  serviceMonths: 1,
  boardMembers: 5,
  boardShort: 2,
  openDays: 60,
};

export const AXES = [
  { key: "register", ko: "대상·평가단위", en: "Scope & unit", max: 12 },
  { key: "rater", ko: "평가자·확인자", en: "Rater & reviewer", max: 12 },
  { key: "goal", ko: "성과목표·면담", en: "Goals & interview", max: 10 },
  { key: "timing", ko: "평정 시기", en: "Timing", max: 12 },
  { key: "dist", ko: "등급 분포", en: "Grade spread", max: 18 },
  { key: "score", ko: "평정점수", en: "Score", max: 12 },
  { key: "notice", ko: "공개·이의", en: "Notice & appeal", max: 12 },
  { key: "board", ko: "위원회·확정", en: "Committee & final", max: 12 },
];

export const STAGES = [
  { key: "goal", ko: "목표", en: "Goals" },
  { key: "talk", ko: "면담", en: "Interview" },
  { key: "rate", ko: "평가", en: "Rated" },
  { key: "score", ko: "점수", en: "Score" },
  { key: "notice", ko: "공개", en: "Notice" },
  { key: "appeal", ko: "이의", en: "Appeal" },
  { key: "board", ko: "심의", en: "Committee" },
  { key: "final", ko: "확정", en: "Final" },
];

const COLS = {
  period: ["평정기준일", "기준일", "평정기간", "평정일자", "period", "reference date", "rating period"],
  org: ["소속", "부서", "기관", "org", "unit", "division", "office"],
  cls: ["직급", "계급", "직위", "class", "rank", "grade level"],
  name: ["성명", "이름", "사번", "name", "employee", "staff"],
  unit: ["평가단위", "평정단위", "평가 단위", "unit", "rating unit", "appraisal unit"],
  rater: ["평가자", "제1평가자", "1차평가자", "rater", "evaluator", "first rater"],
  checker: ["확인자", "제2평가자", "2차평가자", "checker", "reviewer", "confirming officer"],
  goal: ["성과목표일", "목표설정일", "성과목표", "goal", "goal date", "objectives"],
  talk: ["면담일", "성과면담일", "면담", "interview", "feedback date", "interview date"],
  months: ["근무개월", "실제근무", "근무기간", "months", "service months", "months served"],
  rated: ["평가일", "평정일", "평가완료일", "rated on", "evaluation date", "reviewed on"],
  rate: ["등급", "평가등급", "평정등급", "rating", "grade", "grade given", "appraisal rating"],
  score: ["평정점수", "평가점수", "점수", "score", "points"],
  notice: ["공개일", "결과공개일", "통보일", "notified on", "disclosed on", "notice date"],
  appeal: ["이의신청일", "이의신청", "이의", "appeal", "appeal date", "objection"],
  decide: ["이의결정일", "결정일", "appeal decision", "appeal decided", "decided on", "decision date"],
  reason: ["결정사유", "사유", "reason", "grounds", "decision reason"],
  adjust: ["조정신청일", "조정신청", "adjustment", "adjustment request", "review request"],
  board: ["위원회심의일", "위원회", "심의일", "committee", "committee date", "board date", "panel"],
  members: ["위원수", "위원 인원", "위원수(명)", "members", "committee size", "panel size"],
  final: ["최종등급", "확정등급", "final rating", "final grade"],
  finalScore: ["최종점수", "확정점수", "final score"],
  reflected: ["반영", "명부반영", "승진반영", "reflected", "applied", "roster", "listed on roster"],
  note: ["비고", "메모", "note", "remark"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.()\-_/[\]%&]/g, "");

const NONE = /^(없음|없|무|미기재|미정|미해당|해당\s*없음|해당없음|비해당|진행중|진행 중|계속|no|none|n|-|—|na|n\/a|not set|not applicable|pending|ongoing)$/i;
const YES = /^(반영|반영됨|완료|유|있음|yes|y|done|applied|reflected)$/i;

/* 등급 표기 — 수·우·양·가 / 탁월·우수·보통·미흡 / S·A·B·C. rank 1이 최상위. */
const GRADES = [
  { rank: 1, re: /^(수|탁월|최상위|s|excellent|outstanding|top)$/i },
  { rank: 2, re: /^(우|우수|a|high|good|above)$/i },
  { rank: 3, re: /^(양|보통|b|fair|meets)$/i },
  { rank: 4, re: /^(가|미흡|최하위|c|low|poor|below|unsatisfactory)$/i },
];

export function gradeRank(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  for (const g of GRADES) if (g.re.test(s)) return g.rank;
  return null;
}

export function gradeName(rank, lang = "ko") {
  const ko = { 1: "수", 2: "우", 3: "양", 4: "가" };
  const en = { 1: "Top", 2: "High", 3: "Fair", 4: "Low" };
  return (lang === "en" ? en : ko)[rank] || "—";
}

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const keys = header.map(hkey);
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = keys.findIndex((h, i) => !used.has(i) && aliases.some((a) => hkey(a) === h));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.name === undefined && map.unit === undefined) return { ok: false, error: "header" };
  const fields = Object.keys(COLS);
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const rec = { i: rows.length + 1, line: i + 1 };
    for (const f of fields) rec[`${f}Raw`] = map[f] === undefined ? "" : norm(cells[map[f]]);
    rows.push(rec);
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 값 해석 ─────────────────────────────────────────── */
export function hasText(raw) {
  const s = norm(raw);
  return !!s && !NONE.test(low(s));
}

export function numOf(raw) {
  const s = norm(raw).replace(/,/g, "");
  if (!s || NONE.test(low(s))) return null;
  const m = s.match(/-?\d+(\.\d+)?/);
  return m ? Number(m[0]) : null;
}

export function parseDate(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  const d = s.match(/(\d{4})\D{1,3}(\d{1,2})\D{1,3}(\d{1,2})/);
  if (!d) return null;
  const y = Number(d[1]);
  const mo = Number(d[2]);
  const day = Number(d[3]);
  if (mo < 1 || mo > 12 || day < 1 || day > 31) return null;
  return Date.UTC(y, mo - 1, day);
}

export function daysBetween(a, b) {
  if (a === null || b === null) return null;
  return Math.round((b - a) / 86400000);
}

export function fmtDate(ms) {
  if (ms === null || ms === undefined) return "—";
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
}

export function addDays(ms, n) {
  return ms === null ? null : ms + n * 86400000;
}

const round1 = (v) => Math.round(v * 10) / 10;

/* ── 행의 성격 ───────────────────────────────────────── */
export function classifyRow(row) {
  const period = parseDate(row.periodRaw);
  const goal = parseDate(row.goalRaw);
  const talk = parseDate(row.talkRaw);
  const rated = parseDate(row.ratedRaw);
  const notice = parseDate(row.noticeRaw);
  const appeal = parseDate(row.appealRaw);
  const decide = parseDate(row.decideRaw);
  const adjust = parseDate(row.adjustRaw);
  const board = parseDate(row.boardRaw);

  const months = numOf(row.monthsRaw);
  const score = numOf(row.scoreRaw);
  const members = numOf(row.membersRaw);
  const finalScore = numOf(row.finalScoreRaw);

  const rank = gradeRank(row.rateRaw);
  const finalRank = gradeRank(row.finalRaw);

  const shortService = months !== null && months < LIMITS.serviceMonths;
  const unitKey = norm(row.unitRaw) || `${norm(row.orgRaw)}·${norm(row.clsRaw)}`;
  const periodMonth = period === null ? null : new Date(period).getUTCMonth();
  const periodDay = period === null ? null : new Date(period).getUTCDate();

  return {
    period, goal, talk, rated, notice, appeal, decide, adjust, board,
    months, score, members, finalScore, rank, finalRank,
    shortService, unitKey, periodMonth, periodDay,
    hasOrg: hasText(row.orgRaw),
    hasCls: hasText(row.clsRaw),
    hasName: hasText(row.nameRaw),
    hasUnit: hasText(row.unitRaw),
    hasPeriod: period !== null,
    hasRater: hasText(row.raterRaw),
    hasChecker: hasText(row.checkerRaw),
    hasGoal: goal !== null,
    hasTalk: talk !== null,
    hasRated: rated !== null,
    hasRate: rank !== null,
    hasScore: score !== null && score > 0,
    hasNotice: notice !== null,
    hasAppeal: appeal !== null,
    hasDecide: decide !== null,
    hasReason: hasText(row.reasonRaw),
    hasAdjust: adjust !== null,
    hasBoard: board !== null,
    hasMembers: members !== null && members > 0,
    hasFinal: finalRank !== null,
    hasFinalScore: finalScore !== null,
    reflected: YES.test(norm(row.reflectedRaw)),
    hasNote: hasText(row.noteRaw),
    selfRated: hasText(row.raterRaw) && norm(row.raterRaw) === norm(row.nameRaw),
    sameChecker: hasText(row.raterRaw) && hasText(row.checkerRaw) && norm(row.raterRaw) === norm(row.checkerRaw),
    ratedEarly: rated !== null && period !== null && rated < period,
    goalLate: goal !== null && period !== null && goal > period,
    ratedSlow: rated !== null && period !== null && daysBetween(period, rated) > LIMITS.openDays,
    periodOdd: period !== null && !((periodMonth === 5 && periodDay === 30) || (periodMonth === 11 && periodDay === 31)),
    scoreOver: score !== null && score > LIMITS.scoreMax,
    scoreWithoutRate: score !== null && score > 0 && rank === null,
    rateWithoutScore: rank !== null && (score === null || score <= 0),
    appealOpen: appeal !== null && decide === null,
    appealUndated: decide !== null && appeal === null,
    reasonMissing: decide !== null && !hasText(row.reasonRaw),
    adjustOpen: adjust !== null && board === null,
    boardMissing: finalRank !== null && board === null,
    membersOne: members !== null && members === 1,
    membersShort: members !== null && members >= LIMITS.boardShort && members < LIMITS.boardMembers,
    finalMissing: finalRank === null,
    reflectedMissing: !YES.test(norm(row.reflectedRaw)),
    bottomNoReason: rank === 4 && !hasText(row.noteRaw) && !hasText(row.reasonRaw),
  };
}

/* ── 평가단위별 분포 ─────────────────────────────────── */
export function allowedCount(n, ratio) {
  if (n <= 0) return 0;
  return Math.max(1, Math.round(n * ratio));
}

export function distOf(rows) {
  const map = new Map();
  for (const r of rows) {
    const c = classifyRow(r);
    if (!map.has(c.unitKey)) map.set(c.unitKey, { key: c.unitKey, n: 0, top: 0, bottom: 0, rated: 0, rows: [] });
    const u = map.get(c.unitKey);
    u.n += 1;
    u.rows.push(r.i);
    if (c.rank !== null) {
      u.rated += 1;
      if (c.rank === 1) u.top += 1;
      if (c.rank === 4) u.bottom += 1;
    }
  }
  const out = [];
  for (const u of map.values()) {
    const allowTop = allowedCount(u.n, LIMITS.top);
    const allowBottom = allowedCount(u.n, LIMITS.bottom);
    const small = u.n < LIMITS.unitMin;
    out.push({
      key: u.key, n: u.n, rated: u.rated, top: u.top, bottom: u.bottom, allowTop, allowBottom,
      topOver: u.n >= LIMITS.unitMin && u.top > allowTop,
      bottomOver: u.n >= LIMITS.unitMin && u.bottom > allowBottom,
      smallOver: small && (u.top > allowTop || u.bottom > allowBottom),
      topPct: u.n ? round1((u.top / u.n) * 100) : 0,
      bottomPct: u.n ? round1((u.bottom / u.n) * 100) : 0,
      rows: u.rows,
    });
  }
  out.sort((a, b) => b.n - a.n || a.key.localeCompare(b.key, "ko"));
  return out;
}

/* ── 점수 ─────────────────────────────────────────────── */
export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score, blocked = false) {
  if (blocked) return "blocked";
  if (score >= 90) return "ready";
  if (score >= 70) return "partial";
  return "poor";
}

export function analyze(text) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const rows = table.rows;

  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) { f = { code, severity, rows: [], data: {} }; findings.push(f); }
    const list = Array.isArray(row) ? row : row == null ? [] : [row];
    for (const v of list) if (!f.rows.includes(v)) f.rows.push(v);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = f.data[k] === undefined ? v : Math.max(v, f.data[k]);
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const flags = Object.fromEntries(AXES.map((a) => [a.key, new Set()]));
  const flag = (axis, row) => flags[axis].add(row);

  const dist = distOf(rows);
  const distRows = new Map();
  for (const d of dist) for (const i of d.rows) distRows.set(i, d);

  for (const r of rows) {
    const c = classifyRow(r);
    const who = { sample: r.nameRaw || r.unitRaw || `#${r.i}` };

    /* 1 — 대상·평가단위 */
    if (!c.hasName) { flag("register", r.i); add("name_missing", "high", r.i, who); }
    if (!c.hasCls) { flag("register", r.i); add("class_missing", "med", r.i, who); }
    if (!c.hasUnit) { flag("register", r.i); add("unit_missing", "high", r.i, who); }
    if (!c.hasOrg) { flag("register", r.i); add("org_missing", "low", r.i, who); }
    if (!c.hasPeriod) { flag("register", r.i); add("period_missing", "med", r.i, who); }
    if (c.shortService) { flag("register", r.i); add("service_short", "med", r.i, { sample: who.sample, months: c.months }); }

    /* 2 — 평가자·확인자 */
    if (!c.hasRater) { flag("rater", r.i); add("rater_missing", "high", r.i, who); }
    if (!c.hasChecker) { flag("rater", r.i); add("checker_missing", "med", r.i, who); }
    if (c.selfRated) { flag("rater", r.i); add("self_rated", "high", r.i, who); }
    if (c.sameChecker) { flag("rater", r.i); add("same_checker", "med", r.i, who); }

    /* 3 — 성과목표·면담 */
    if (!c.hasGoal) { flag("goal", r.i); add("goal_missing", "med", r.i, who); }
    else if (c.goalLate) { flag("goal", r.i); add("goal_late", "low", r.i, { sample: who.sample, days: daysBetween(c.period, c.goal) }); }
    if (!c.hasTalk) { flag("goal", r.i); add("talk_missing", "low", r.i, who); }

    /* 4 — 평정 시기 */
    if (!c.hasRated) { flag("timing", r.i); add("rated_missing", "high", r.i, who); }
    else {
      if (c.ratedEarly) { flag("timing", r.i); add("rated_early", "med", r.i, { sample: who.sample, days: daysBetween(c.rated, c.period) }); }
      if (c.ratedSlow) { flag("timing", r.i); add("rated_slow", "low", r.i, { sample: who.sample, days: daysBetween(c.period, c.rated) }); }
    }
    if (c.periodOdd) { flag("timing", r.i); add("period_odd", "low", r.i, who); }

    /* 5 — 등급 분포 (행 수준: 등급 자체) */
    if (c.rank === null) { flag("dist", r.i); add("grade_missing", "high", r.i, who); }

    /* 6 — 평정점수 */
    if (!c.hasScore) { flag("score", r.i); add("score_missing", "med", r.i, who); }
    if (c.scoreOver) { flag("score", r.i); add("score_over", "high", r.i, { sample: who.sample, score: c.score }); }
    if (c.rateWithoutScore) { flag("score", r.i); add("grade_no_score", "med", r.i, who); }
    if (c.bottomNoReason) { flag("score", r.i); add("bottom_no_reason", "low", r.i, who); }
    if (c.finalScore !== null && c.finalScore > LIMITS.scoreMax) { flag("score", r.i); add("final_score_over", "high", r.i, { sample: who.sample, score: c.finalScore }); }

    /* 7 — 공개·이의 */
    if (!c.hasNotice) { flag("notice", r.i); add("notice_missing", "med", r.i, who); }
    if (c.appealOpen) { flag("notice", r.i); add("appeal_open", "high", r.i, { sample: who.sample, days: daysBetween(c.appeal, TODAY) }); }
    if (c.appealUndated) { flag("notice", r.i); add("appeal_undated", "med", r.i, who); }
    if (c.reasonMissing) { flag("notice", r.i); add("reason_missing", "med", r.i, who); }
    if (c.adjustOpen) { flag("notice", r.i); add("adjust_open", "high", r.i, who); }

    /* 8 — 위원회·확정 */
    if (!c.hasMembers) { flag("board", r.i); add("members_missing", "med", r.i, who); }
    else if (c.membersOne) { flag("board", r.i); add("members_one", "high", r.i, who); }
    else if (c.membersShort) { flag("board", r.i); add("members_short", "low", r.i, who); }
    if (c.boardMissing) { flag("board", r.i); add("board_missing", "med", r.i, who); }
    if (c.finalMissing) { flag("board", r.i); add("final_missing", "high", r.i, who); }
    if (c.reflectedMissing) { flag("board", r.i); add("reflected_missing", "low", r.i, who); }
  }

  /* 5 — 등급 분포 (평가단위 수준) */
  const topUnits = dist.filter((d) => d.topOver);
  const bottomUnits = dist.filter((d) => d.bottomOver);
  const smallUnits = dist.filter((d) => d.smallOver);
  if (topUnits.length) {
    add("dist_top", "high", topUnits.flatMap((d) => d.rows), {
      units: topUnits.map((d) => d.key),
      top: Math.max(...topUnits.map((d) => d.top)),
      allowTop: Math.max(...topUnits.map((d) => d.allowTop)),
      n: Math.max(...topUnits.map((d) => d.n)),
      sample: topUnits[0].key,
    });
    for (const d of topUnits) for (const i of d.rows) flag("dist", i);
  }
  if (bottomUnits.length) {
    add("dist_bottom", "high", bottomUnits.flatMap((d) => d.rows), {
      units: bottomUnits.map((d) => d.key),
      bottom: Math.max(...bottomUnits.map((d) => d.bottom)),
      allowBottom: Math.max(...bottomUnits.map((d) => d.allowBottom)),
      n: Math.max(...bottomUnits.map((d) => d.n)),
      sample: bottomUnits[0].key,
    });
    for (const d of bottomUnits) for (const i of d.rows) flag("dist", i);
  }
  if (smallUnits.length) {
    add("dist_small", "low", smallUnits.flatMap((d) => d.rows), { sample: smallUnits[0].key, n: Math.min(...smallUnits.map((d) => d.n)) });
    for (const d of smallUnits) for (const i of d.rows) flag("dist", i);
  }

  const axes = {};
  for (const a of AXES) {
    const ratio = rows.length > 0 ? Math.min(1, flags[a.key].size / rows.length) : 0;
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  const rowScore = [];
  for (const r of rows) {
    const c = classifyRow(r);
    let lost = 0;
    if (!c.hasName) lost += 3;
    if (!c.hasCls) lost += 2;
    if (!c.hasUnit) lost += 3;
    if (!c.hasOrg) lost += 1;
    if (!c.hasPeriod) lost += 2;
    if (c.shortService) lost += 4;
    if (!c.hasRater) lost += 5;
    if (!c.hasChecker) lost += 3;
    if (c.selfRated) lost += 5;
    if (c.sameChecker) lost += 2;
    if (!c.hasGoal) lost += 3;
    else if (c.goalLate) lost += 1;
    if (!c.hasTalk) lost += 2;
    if (!c.hasRated) lost += 6;
    else {
      if (c.ratedEarly) lost += 4;
      if (c.ratedSlow) lost += 1;
    }
    if (c.periodOdd) lost += 1;
    const d = distRows.get(r.i);
    if (c.rank === null) lost += 6;
    else if (d && (d.topOver || d.bottomOver)) lost += 7;
    else if (d && d.smallOver) lost += 2;
    if (!c.hasScore) lost += 3;
    if (c.scoreOver) lost += 5;
    if (c.rateWithoutScore) lost += 2;
    if (c.bottomNoReason) lost += 1;
    if (c.finalScore !== null && c.finalScore > LIMITS.scoreMax) lost += 3;
    if (!c.hasNotice) lost += 3;
    if (c.appealOpen) lost += 5;
    if (c.appealUndated) lost += 2;
    if (c.reasonMissing) lost += 2;
    if (c.adjustOpen) lost += 4;
    if (!c.hasMembers) lost += 2;
    else if (c.membersOne) lost += 4;
    else if (c.membersShort) lost += 1;
    if (c.boardMissing) lost += 2;
    if (c.finalMissing) lost += 5;
    if (c.reflectedMissing) lost += 1;
    rowScore.push({
      i: r.i,
      title: r.nameRaw || r.unitRaw || `#${r.i}`,
      unit: c.unitKey,
      score: Math.max(0, round1(100 - lost)),
      lost: round1(lost),
      rank: c.rank,
      finalRank: c.finalRank,
      scoreValue: c.score,
      period: c.period,
      rated: c.rated,
      notice: c.notice,
      appeal: c.appeal,
      decide: c.decide,
      months: c.months,
    });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const cn = (fn) => rows.filter((r) => fn(classifyRow(r))).length;
  const blocked = cn((c) => c.rank === null || c.appealOpen || c.finalMissing || c.scoreOver || c.selfRated) + topUnits.length + bottomUnits.length;

  const stats = {
    rows: rows.length,
    units: dist.length,
    blocked: Math.min(rows.length, blocked),
    topUnits: topUnits.length,
    bottomUnits: bottomUnits.length,
    smallUnits: smallUnits.length,
    ungraded: cn((c) => c.rank === null),
    raterMissing: cn((c) => !c.hasRater),
    selfRated: cn((c) => c.selfRated),
    goalMissing: cn((c) => !c.hasGoal),
    talkMissing: cn((c) => !c.hasTalk),
    ratedMissing: cn((c) => !c.hasRated),
    noticeMissing: cn((c) => !c.hasNotice),
    appealOpen: cn((c) => c.appealOpen),
    finalMissing: cn((c) => c.finalMissing),
    reflectedMissing: cn((c) => c.reflectedMissing),
    scoreOver: cn((c) => c.scoreOver),
    shortService: cn((c) => c.shortService),
    avgScore: (() => {
      const vals = rows.map((r) => classifyRow(r)).filter((c) => c.score !== null && c.score > 0).map((c) => c.score);
      return vals.length ? round1(vals.reduce((s, v) => s + v, 0) / vals.length) : 0;
    })(),
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    worst: rowScore.slice().sort((x, y) => x.score - y.score)[0] || null,
    best: rowScore.slice().sort((x, y) => y.score - x.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    ok: true, score, grade: gradeOf(score), band: bandOf(score, blocked > 0), axes, findings,
    rows, rowScore, dist, stats, ruleDate: RULE_DATE, version: VERSION,
  };
}

export function stageOf(row) {
  const c = classifyRow(row);
  return {
    goal: c.hasGoal,
    talk: c.hasTalk,
    rate: c.hasRated,
    score: c.hasScore,
    notice: c.hasNotice,
    appeal: c.hasAppeal ? c.hasDecide : c.hasNotice,
    board: c.hasBoard,
    final: c.hasFinal,
  };
}

export function rowVerdict(row) {
  const c = classifyRow(row);
  if (!c.hasName || !c.hasUnit || !c.hasCls || !c.hasPeriod) return "register";
  if (!c.hasRater || c.selfRated) return "rater";
  if (!c.hasGoal || !c.hasTalk) return "goal";
  if (!c.hasRated || c.ratedEarly) return "timing";
  if (c.rank === null) return "dist";
  if (!c.hasScore || c.scoreOver) return "score";
  if (c.appealOpen || c.adjustOpen) return "notice";
  if (c.finalMissing || c.membersOne) return "board";
  if (!c.hasNotice || c.reasonMissing) return "notice";
  if (c.reflectedMissing || c.boardMissing) return "board";
  return "clear";
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Reference date", "Org", "Class", "Name", "Rating unit", "Rater", "Reviewer", "Goal date", "Interview", "Months served", "Rated on", "Grade", "Score (of 70)", "Notified on", "Appeal filed", "Appeal decided", "Reason", "Adjustment request", "Committee date", "Members", "Final grade", "Final score", "Roster", "Note", "Verdict", "Row score"]
    : ["행", "평정기준일", "소속", "직급", "성명", "평가단위", "평가자", "확인자", "성과목표일", "면담일", "근무개월", "평가일", "등급", "평정점수", "공개일", "이의신청일", "이의결정일", "결정사유", "조정신청일", "위원회심의일", "위원수", "최종등급", "최종점수", "반영", "비고", "판정", "행 점수"];
  const vmap = en
    ? { register: "scope", rater: "rater", goal: "goals", timing: "timing", dist: "spread", score: "score", notice: "appeal", board: "committee", clear: "clear" }
    : { register: "대상·단위 미비", rater: "평가자 미비", goal: "목표·면담 미비", timing: "시기 미비", dist: "분포 미비", score: "점수 미비", notice: "공개·이의 미비", board: "위원회·확정 미비", clear: "정상" };
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const c = classifyRow(row);
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0 };
    const cells = [
      String(row.i), row.periodRaw, row.orgRaw, row.clsRaw, row.nameRaw, row.unitRaw, row.raterRaw, row.checkerRaw,
      row.goalRaw, row.talkRaw, row.monthsRaw, row.ratedRaw, row.rateRaw, row.scoreRaw, row.noticeRaw,
      row.appealRaw, row.decideRaw, row.reasonRaw, row.adjustRaw, row.boardRaw, row.membersRaw,
      row.finalRaw, row.finalScoreRaw, row.reflectedRaw, row.noteRaw,
      vmap[rowVerdict(row)] || "", rs.score.toFixed(1),
    ];
    lines.push(cells.map((v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v))).join(","));
  }
  return lines.join("\n") + "\n";
}
