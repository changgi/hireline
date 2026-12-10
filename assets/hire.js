/*!
 * hire.js — 공개채용(공고·접수·전형·면접·합격·임용) 대장의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES·STAGES·classifyRow·rowVerdict·stageOf·groupsOf 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 다음이다.
 *  · 「공무원임용시험령」(대통령령, 시행 2026. 12. 1.) 제47조제1항은 공개경쟁채용시험을 시험기일 20일 전까지,
 *    같은 조 제2항은 경력경쟁채용시험을 응시원서 접수 마감일 10일 전까지 공고하도록 정한다. 같은 조 제1항 단서는
 *    시험 일정 등 미리 공고할 사항을 90일 전까지, 변경 사항을 7일 전까지 공고하도록 정한다.
 *  · 제13조제1항은 면접시험·서류전형의 시험위원을 2명 이상(5급 이상 공무원 채용시험의 면접시험 위원은 3명 이상)으로
 *    하되, 시험위원의 2분의 1 이상을 다른 행정기관 소속 공무원 또는 민간인으로 하도록 정한다.
 *  · 제35조제1항은 응시수수료를 5급 이상 1만원, 6·7급 7천원, 8·9급 5천원으로 정한다.
 *  · 「공무원임용령」 제13조의2제1항은 병역복무·학업·6개월 이상 장기요양·임신·출산 그 밖의 부득이한 사유로
 *    채용후보자 명부의 유효기간 범위에서 임용을 유예할 수 있도록 정한다. 채용후보자 명부의 유효기간은 2년이며,
 *    병역복무 기간은 이 기간에 포함되지 않는다.
 *  · 「국가공무원법」 제33조는 임용 결격사유를 정하고, 같은 법 제34조는 결격사유가 있는 사람의 임용을 금지한다.
 *
 * 이 도구는 대장에 적힌 값만 셉니다. 누구를 뽑을지, 누가 더 나은 지원자인지 판정하지 않으며, 응시자 개인의 자격을
 * 다시 심사하지 않습니다. 기관이 정한 공고 기한·위원 구성·수수료가 있으면 그 값이 우선이고, 낮은 점수는
 * “이 대장으로는 채용 절차가 확인되지 않는다”는 뜻입니다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-10";
export const TODAY = Date.UTC(2026, 11, 10);

export const LIMITS = {
  noticePublic: 20,
  noticeCareer: 10,
  noticeAhead: 90,
  noticeChange: 7,
  panelMin: 2,
  panelMinFive: 3,
  outsideRatio: 0.5,
  deferYears: 2,
  fee: { five: 10000, six: 7000, eight: 5000 },
};

export const AXES = [
  { key: "notice", ko: "공고 시기", en: "Notice timing", max: 16 },
  { key: "content", ko: "공고 내용", en: "Notice content", max: 10 },
  { key: "qual", ko: "응시자격·수수료", en: "Eligibility & fee", max: 12 },
  { key: "order", ko: "접수·전형 순서", en: "Sequence", max: 12 },
  { key: "panel", ko: "면접위원", en: "Interview panel", max: 16 },
  { key: "select", ko: "선발·합격", en: "Selection", max: 14 },
  { key: "appoint", ko: "임용·유예", en: "Appointment", max: 12 },
  { key: "record", ko: "기록·서약", en: "Record & oath", max: 8 },
];

export const STAGES = [
  { key: "notice", ko: "공고", en: "Notice" },
  { key: "apply", ko: "접수", en: "Apply" },
  { key: "exam", ko: "필기", en: "Written" },
  { key: "first", ko: "서류", en: "Screened" },
  { key: "interview", ko: "면접", en: "Interview" },
  { key: "select", ko: "합격", en: "Selected" },
  { key: "appoint", ko: "임용", en: "Appointed" },
  { key: "record", ko: "기록", en: "Record" },
];

const COLS = {
  notice: ["공고일", "채용공고일", "시행공고일", "공고일자", "notice", "notice date", "announced on", "announcement date"],
  media: ["공고매체", "매체", "게시처", "공고처", "media", "channel", "published in", "notice channel"],
  items: ["공고항목", "공고내용", "게시항목", "공고 사항", "items", "notice contents", "notice items"],
  route: ["채용구분", "시험구분", "채용유형", "채용방법", "route", "type", "track", "recruitment type"],
  cls: ["직급", "계급", "직위", "임용직급", "class", "grade", "rank", "position level"],
  job: ["직무", "분야", "직렬", "직무분야", "직위명", "job", "field", "series", "position"],
  seats: ["선발인원", "채용인원", "모집인원", "정원", "seats", "positions", "vacancies", "headcount"],
  open: ["접수시작", "접수시작일", "원서접수시작", "접수 시작", "opens", "apply opens", "application opens", "apply from"],
  close: ["접수마감", "접수마감일", "원서마감", "접수 마감", "closes", "apply closes", "application closes", "apply by"],
  exam: ["시험일", "필기시험일", "필기일", "필기", "exam", "exam date", "written test", "test date"],
  pass1: ["서류합격일", "필기합격발표", "1차합격발표", "1차발표", "first pass", "first round", "screening result"],
  interview: ["면접일", "면접시험일", "면접", "interview", "interview date"],
  members: ["면접위원수", "위원수", "면접위원", "위원 인원", "members", "panel", "panel size", "interviewers"],
  outside: ["외부위원수", "외부위원", "민간위원수", "타기관위원", "outside", "external members", "outside members"],
  fee: ["응시수수료", "수수료", "응시료", "fee", "application fee"],
  applicants: ["응시인원", "접수인원", "지원자", "지원인원", "applicants", "applications"],
  selected: ["최종합격인원", "합격인원", "합격자수", "최종합격", "selected", "successful candidates", "appointees"],
  announce: ["합격발표일", "최종발표일", "합격자발표일", "발표일", "announced", "results", "result date", "results announced"],
  appoint: ["임용일", "임용일자", "임용예정일", "발령일", "appointed", "appointment date", "appointed on"],
  defer: ["임용유예", "유예사유", "유예 사유", "deferral", "deferral reason", "deferred for"],
  deferEnd: ["유예종료일", "유예기간", "유예 종료", "deferral end", "deferral until", "deferral period"],
  check: ["결격확인", "결격사유확인", "신원확인", "결격", "clearance", "eligibility check", "disqualification check"],
  oath: ["서약", "시험위원서약", "서약서", "회피", "oath", "declaration", "conflict check"],
  note: ["비고", "메모", "특기사항", "note", "remark", "remarks"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.()\-_/[\]]/g, "");

const NONE = /^(없음|없|무|미기재|미정|미해당|해당\s*없음|해당없음|비해당|진행중|진행 중|계속|no|none|n|-|—|na|n\/a|not set|not applicable|pending|ongoing)$/i;
const YES = /^(완료|확인|확인함|확인 완료|유|있음|제출|서약|yes|y|done|confirmed|checked|submitted|sworn)$/i;

const DEFER_REASONS = [
  { key: "military", ko: "병역", re: /(병역|입대|징집|소집|군\s*복무|military|conscript)/i },
  { key: "study", ko: "학업", re: /(학업|진학|유학|졸업|study|school|academic)/i },
  { key: "illness", ko: "질병", re: /(질병|장기요양|요양|치료|illness|medical|treatment)/i },
  { key: "birth", ko: "임신·출산", re: /(임신|출산|육아|pregnan|birth|maternity)/i },
  { key: "other", ko: "그 밖", re: /(부득이|기타|그\s*밖|other|unavoidable)/i },
];

export function deferReason(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  for (const r of DEFER_REASONS) if (r.re.test(s)) return r.key;
  return null;
}

export function classRank(raw) {
  const s = norm(raw);
  if (!s) return null;
  const m = s.match(/[1-9]/);
  return m ? Number(m[0]) : null;
}

export function routeOf(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  if (/(임기제|기간제|계약직|term|fixed-term|temporary)/i.test(s)) return "term";
  if (/(경력|특별|특채|career|special)/i.test(s)) return "career";
  if (/(공개|공채|open|competitive)/i.test(s)) return "public";
  return "public";
}

export function expectedFee(rank) {
  if (rank === null) return null;
  if (rank <= 5) return LIMITS.fee.five;
  if (rank <= 7) return LIMITS.fee.six;
  return LIMITS.fee.eight;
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
  if (map.route === undefined && map.cls === undefined && map.job === undefined) return { ok: false, error: "header" };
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

/* 공고 항목 — 과목·배점, 발표 시기, 접수 장소·기한을 갖췄는가 */
export function itemCount(raw) {
  const s = norm(raw);
  if (!s) return 0;
  const rules = [
    /(과목|배점|출제|subject|points|weight)/i,
    /(발표|합격자|result|announce)/i,
    /(접수|원서|교부|기한|applica|deadline)/i,
    /(특전|가점|benefit|preference)/i,
  ];
  return rules.filter((r) => r.test(s)).length;
}

/* ── 행의 성격 ───────────────────────────────────────── */
export function classifyRow(row) {
  const notice = parseDate(row.noticeRaw);
  const open = parseDate(row.openRaw);
  const close = parseDate(row.closeRaw);
  const exam = parseDate(row.examRaw);
  const pass1 = parseDate(row.pass1Raw);
  const interview = parseDate(row.interviewRaw);
  const announce = parseDate(row.announceRaw);
  const appoint = parseDate(row.appointRaw);
  const deferEnd = parseDate(row.deferEndRaw);

  const seats = numOf(row.seatsRaw);
  const members = numOf(row.membersRaw);
  const outside = numOf(row.outsideRaw);
  const fee = numOf(row.feeRaw);
  const applicants = numOf(row.applicantsRaw);
  const selected = numOf(row.selectedRaw);

  const rank = classRank(row.clsRaw);
  const route = routeOf(row.routeRaw);
  const reason = deferReason(row.deferRaw);
  const hasDefer = hasText(row.deferRaw);
  const items = itemCount(row.itemsRaw);

  const needMembers = rank !== null && rank <= 5 ? LIMITS.panelMinFive : LIMITS.panelMin;
  const leadDays = notice === null ? null : daysBetween(notice, route === "career" ? close : exam);
  const needLead = route === "career" ? LIMITS.noticeCareer : LIMITS.noticePublic;
  const leadShort = leadDays !== null && route !== "term" && leadDays < needLead;
  const deferLimit = announce === null ? null : addDays(announce, Math.round(LIMITS.deferYears * 365.25));

  return {
    notice, open, close, exam, pass1, interview, announce, appoint, deferEnd,
    seats, members, outside, fee, applicants, selected, rank, route, reason, hasDefer, items,
    needMembers, leadDays, needLead, leadShort, deferLimit,
    hasNotice: notice !== null,
    hasMedia: hasText(row.mediaRaw),
    hasItems: items >= 3,
    hasCls: rank !== null,
    hasJob: hasText(row.jobRaw),
    hasRoute: route !== null,
    hasSeats: seats !== null && seats > 0,
    hasOpen: open !== null,
    hasClose: close !== null,
    hasExam: exam !== null,
    hasPass1: pass1 !== null,
    hasInterview: interview !== null,
    hasMembers: members !== null && members > 0,
    hasOutside: outside !== null && outside >= 0,
    hasFee: fee !== null && fee >= 0,
    hasApplicants: applicants !== null,
    hasSelected: selected !== null,
    hasAnnounce: announce !== null,
    hasAppoint: appoint !== null,
    checked: YES.test(norm(row.checkRaw)),
    sworn: YES.test(norm(row.oathRaw)),
    hasNote: hasText(row.noteRaw),
    noticeAfterOpen: notice !== null && open !== null && notice > open,
    closeBeforeOpen: open !== null && close !== null && close < open,
    examBeforeClose: exam !== null && close !== null && exam < close,
    passBeforeExam: pass1 !== null && exam !== null && pass1 < exam,
    interviewBeforePass: interview !== null && pass1 !== null && interview < pass1,
    announceBeforeInterview: announce !== null && interview !== null && announce < interview,
    appointBeforeAnnounce: appoint !== null && announce !== null && appoint < announce,
    panelShort: members !== null && members > 0 && members < needMembers,
    outsideShort: members !== null && outside !== null && members > 0 && outside * 2 < members,
    feeMismatch: fee !== null && rank !== null && fee !== expectedFee(rank),
    applicantsShort: applicants !== null && seats !== null && seats > 0 && applicants < seats,
    selectedOver: selected !== null && seats !== null && seats > 0 && selected > seats,
    deferInvalid: hasDefer && reason === null,
    deferLong: deferEnd !== null && deferLimit !== null && deferEnd > deferLimit,
    deferNoEnd: hasDefer && deferEnd === null,
  };
}

/* ── 채용구분별 묶음 ─────────────────────────────────── */
export function groupsOf(rows) {
  const map = new Map();
  for (const r of rows) {
    const c = classifyRow(r);
    const key = c.route || "unknown";
    if (!map.has(key)) map.set(key, { key, n: 0, seats: 0, applicants: 0, selected: 0, lead: null, flagged: 0, rows: [] });
    const g = map.get(key);
    g.n += 1;
    if (c.seats !== null) g.seats += c.seats;
    if (c.applicants !== null) g.applicants += c.applicants;
    if (c.selected !== null) g.selected += c.selected;
    if (c.leadDays !== null && c.route !== "term") g.lead = g.lead === null ? c.leadDays : Math.min(g.lead, c.leadDays);
    if (c.leadShort || c.panelShort || c.outsideShort || c.feeMismatch || c.selectedOver || !c.checked) g.flagged += 1;
    g.rows.push(r.i);
  }
  const order = ["public", "career", "term", "unknown"];
  return [...map.values()].sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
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

const ROW_LOST = {
  route_missing: 2, notice_missing: 6, notice_late: 7, notice_after_open: 3,
  media_missing: 1, items_short: 2,
  check_missing: 5, fee_missing: 2, fee_mismatch: 3,
  open_missing: 3, close_before_open: 5, exam_before_close: 3, pass_before_exam: 3, interview_before_pass: 3,
  members_missing: 5, members_short: 6, outside_short: 4,
  seats_missing: 3, applicants_short: 3, selected_over: 5, announce_missing: 3, announce_before_interview: 3,
  appoint_missing: 3, appoint_early: 5, defer_invalid: 2, defer_long: 3, defer_end_missing: 1,
  oath_missing: 2, record_missing: 1,
};

const CODE_AXIS = {
  route_missing: "notice", notice_missing: "notice", notice_late: "notice", notice_after_open: "notice",
  media_missing: "content", items_short: "content",
  check_missing: "qual", fee_missing: "qual", fee_mismatch: "qual",
  open_missing: "order", close_before_open: "order", exam_before_close: "order",
  pass_before_exam: "order", interview_before_pass: "order",
  members_missing: "panel", members_short: "panel", outside_short: "panel",
  seats_missing: "select", applicants_short: "select", selected_over: "select",
  announce_missing: "select", announce_before_interview: "select",
  appoint_missing: "appoint", appoint_early: "appoint", defer_invalid: "appoint",
  defer_long: "appoint", defer_end_missing: "appoint",
  oath_missing: "record", record_missing: "record",
};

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
  const hit = (code, severity, r, c, data = {}) => {
    flag(CODE_AXIS[code], r.i);
    add(code, severity, r.i, { sample: r.jobRaw || r.clsRaw || `#${r.i}`, ...data });
  };

  for (const r of rows) {
    const c = classifyRow(r);

    /* 1 — 공고 시기 */
    if (!c.hasRoute) hit("route_missing", "med", r, c, {});
    if (!c.hasNotice) hit("notice_missing", "high", r, c, {});
    else if (c.leadShort) hit("notice_late", "high", r, c, { days: c.leadDays, need: c.needLead, route: c.route });
    if (c.noticeAfterOpen) hit("notice_after_open", "med", r, c, { days: daysBetween(c.open, c.notice) });

    /* 2 — 공고 내용 */
    if (!c.hasMedia) hit("media_missing", "low", r, c, {});
    if (!c.hasItems) hit("items_short", "low", r, c, { items: c.items });

    /* 3 — 응시자격·수수료 */
    if (!c.checked) hit("check_missing", "high", r, c, {});
    if (!c.hasFee) hit("fee_missing", "med", r, c, {});
    else if (c.feeMismatch) hit("fee_mismatch", "med", r, c, { fee: c.fee, need: expectedFee(c.rank), rank: c.rank });

    /* 4 — 접수·전형 순서 */
    if (!c.hasOpen) hit("open_missing", "med", r, c, {});
    if (c.closeBeforeOpen) hit("close_before_open", "high", r, c, { days: Math.abs(daysBetween(c.close, c.open)) });
    if (c.examBeforeClose) hit("exam_before_close", "med", r, c, { days: daysBetween(c.exam, c.close) });
    if (c.passBeforeExam) hit("pass_before_exam", "med", r, c, { days: daysBetween(c.pass1, c.exam) });
    if (c.interviewBeforePass) hit("interview_before_pass", "med", r, c, { days: daysBetween(c.interview, c.pass1) });

    /* 5 — 면접위원 */
    if (!c.hasMembers) hit("members_missing", "high", r, c, {});
    else if (c.panelShort) hit("members_short", "high", r, c, { members: c.members, need: c.needMembers, rank: c.rank });
    if (c.hasMembers && c.hasOutside && c.outsideShort) hit("outside_short", "med", r, c, { members: c.members, outside: c.outside });

    /* 6 — 선발·합격 */
    if (!c.hasSeats) hit("seats_missing", "med", r, c, {});
    if (c.applicantsShort) hit("applicants_short", "med", r, c, { applicants: c.applicants, seats: c.seats });
    if (c.selectedOver) hit("selected_over", "high", r, c, { selected: c.selected, seats: c.seats });
    if (!c.hasAnnounce) hit("announce_missing", "med", r, c, {});
    else if (c.announceBeforeInterview) hit("announce_before_interview", "med", r, c, { days: daysBetween(c.announce, c.interview) });

    /* 7 — 임용·유예 */
    if (!c.hasAppoint && !c.hasDefer) hit("appoint_missing", "med", r, c, {});
    if (c.appointBeforeAnnounce) hit("appoint_early", "high", r, c, { days: daysBetween(c.appoint, c.announce) });
    if (c.deferInvalid) hit("defer_invalid", "med", r, c, {});
    if (c.deferLong) hit("defer_long", "med", r, c, { days: daysBetween(c.deferLimit, c.deferEnd) });
    if (c.deferNoEnd) hit("defer_end_missing", "low", r, c, {});

    /* 8 — 기록·서약 */
    if (!c.sworn) hit("oath_missing", "low", r, c, {});
    if (!c.hasNote) hit("record_missing", "low", r, c, {});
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
    if (!c.hasRoute) lost += 2;
    if (!c.hasNotice) lost += 6;
    else if (c.leadShort) lost += 7;
    if (c.noticeAfterOpen) lost += 3;
    if (!c.hasMedia) lost += 1;
    if (!c.hasItems) lost += 2;
    if (!c.checked) lost += 5;
    if (!c.hasFee) lost += 2;
    else if (c.feeMismatch) lost += 3;
    if (!c.hasOpen) lost += 3;
    if (c.closeBeforeOpen) lost += 5;
    if (c.examBeforeClose) lost += 3;
    if (c.passBeforeExam) lost += 3;
    if (c.interviewBeforePass) lost += 3;
    if (!c.hasMembers) lost += 5;
    else if (c.panelShort) lost += 6;
    if (c.hasMembers && c.hasOutside && c.outsideShort) lost += 4;
    if (!c.hasSeats) lost += 3;
    if (c.applicantsShort) lost += 3;
    if (c.selectedOver) lost += 5;
    if (!c.hasAnnounce) lost += 3;
    else if (c.announceBeforeInterview) lost += 3;
    if (!c.hasAppoint && !c.hasDefer) lost += 3;
    if (c.appointBeforeAnnounce) lost += 5;
    if (c.deferInvalid) lost += 2;
    if (c.deferLong) lost += 3;
    if (c.deferNoEnd) lost += 1;
    if (!c.sworn) lost += 2;
    if (!c.hasNote) lost += 1;
    rowScore.push({
      i: r.i,
      title: r.jobRaw || r.clsRaw || `#${r.i}`,
      route: c.route || "unknown",
      score: Math.max(0, round1(100 - lost)),
      lost: round1(lost),
      rank: c.rank,
      leadDays: c.leadDays,
      members: c.members,
      outside: c.outside,
      notice: c.notice,
      close: c.close,
      interview: c.interview,
      announce: c.announce,
      appoint: c.appoint,
      seats: c.seats,
      applicants: c.applicants,
      selected: c.selected,
    });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const cn = (fn) => rows.filter((r) => fn(classifyRow(r))).length;
  const blocked = cn((c) => c.leadShort || c.panelShort || c.outsideShort || c.selectedOver || c.appointBeforeAnnounce || !c.checked || c.feeMismatch || c.closeBeforeOpen);

  const stats = {
    rows: rows.length,
    groups: groupsOf(rows).length,
    blocked: Math.min(rows.length, blocked),
    late: cn((c) => c.leadShort),
    panelShort: cn((c) => c.panelShort),
    outsideShort: cn((c) => c.hasMembers && c.hasOutside && c.outsideShort),
    unchecked: cn((c) => !c.checked),
    feeMismatch: cn((c) => c.feeMismatch),
    selectedOver: cn((c) => c.selectedOver),
    applicantsShort: cn((c) => c.applicantsShort),
    announceMissing: cn((c) => !c.hasAnnounce),
    appointMissing: cn((c) => !c.hasAppoint && !c.hasDefer),
    deferred: cn((c) => c.hasDefer),
    deferLong: cn((c) => c.deferLong),
    unsworn: cn((c) => !c.sworn),
    minLead: (() => {
      const v = rows.map((r) => classifyRow(r)).filter((c) => c.leadDays !== null && c.route !== "term").map((c) => c.leadDays);
      return v.length ? Math.min(...v) : null;
    })(),
    seats: rows.reduce((s, r) => s + (numOf(r.seatsRaw) || 0), 0),
    applicants: rows.reduce((s, r) => s + (numOf(r.applicantsRaw) || 0), 0),
    selected: rows.reduce((s, r) => s + (numOf(r.selectedRaw) || 0), 0),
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
    rows, rowScore, groups: groupsOf(rows), stats, ruleDate: RULE_DATE, version: VERSION,
  };
}

export function stageOf(row) {
  const c = classifyRow(row);
  return {
    notice: c.hasNotice,
    apply: c.hasOpen,
    exam: c.hasExam,
    first: c.hasPass1,
    interview: c.hasInterview,
    select: c.hasAnnounce,
    appoint: c.hasAppoint || c.hasDefer,
    record: c.sworn || c.hasNote,
  };
}

export function rowVerdict(row) {
  const c = classifyRow(row);
  if (!c.hasRoute || !c.hasCls) return "notice";
  if (!c.hasNotice || c.leadShort) return "notice";
  if (!c.hasMedia || !c.hasItems) return "content";
  if (!c.checked || c.feeMismatch) return "qual";
  if (!c.hasOpen || c.closeBeforeOpen || c.examBeforeClose || c.passBeforeExam || c.interviewBeforePass) return "order";
  if (!c.hasMembers || c.panelShort || (c.hasMembers && c.hasOutside && c.outsideShort)) return "panel";
  if (!c.hasSeats || c.selectedOver || c.applicantsShort || !c.hasAnnounce) return "select";
  if ((!c.hasAppoint && !c.hasDefer) || c.appointBeforeAnnounce || c.deferInvalid || c.deferLong) return "appoint";
  if (!c.sworn || !c.hasNote) return "record";
  return "clear";
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Notice date", "Route", "Grade", "Field", "Seats", "Apply opens", "Apply closes", "Exam", "First pass", "Interview", "Panel", "Outside", "Fee", "Applicants", "Selected", "Results", "Appointed", "Deferral", "Deferral end", "Eligibility check", "Oath", "Note", "Verdict", "Row score"]
    : ["행", "공고일", "채용구분", "직급", "직무", "선발인원", "접수시작", "접수마감", "시험일", "1차발표", "면접일", "면접위원수", "외부위원수", "응시수수료", "응시인원", "최종합격인원", "합격발표일", "임용일", "임용유예", "유예종료일", "결격확인", "서약", "비고", "판정", "행 점수"];
  const vmap = en
    ? { notice: "notice", content: "content", qual: "eligibility", order: "sequence", panel: "panel", select: "selection", appoint: "appointment", record: "record", clear: "clear" }
    : { notice: "공고 미비", content: "공고 내용 미비", qual: "자격·수수료 미비", order: "순서 미비", panel: "면접위원 미비", select: "선발 미비", appoint: "임용 미비", record: "기록 미비", clear: "정상" };
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0 };
    const cells = [
      String(row.i), row.noticeRaw, row.routeRaw, row.clsRaw, row.jobRaw, row.seatsRaw, row.openRaw, row.closeRaw,
      row.examRaw, row.pass1Raw, row.interviewRaw, row.membersRaw, row.outsideRaw, row.feeRaw, row.applicantsRaw,
      row.selectedRaw, row.announceRaw, row.appointRaw, row.deferRaw, row.deferEndRaw, row.checkRaw, row.oathRaw, row.noteRaw,
      vmap[rowVerdict(row)] || "", rs.score.toFixed(1),
    ];
    lines.push(cells.map((v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v))).join(","));
  }
  return lines.join("\n") + "\n";
}
