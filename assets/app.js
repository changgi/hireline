/*!
 * app.js — Hireline 화면. 셈은 hire.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, AXES, STAGES, classifyRow, rowVerdict, stageOf, groupsOf, fmtDate, expectedFee, LIMITS, TODAY } from "./hire.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");
const pl = (n, one, many) => `${NF.format(n)} ${n === 1 ? one : many}`;
const pc = (n) => pl(n, "post", "posts");
const pn = (n) => pl(n, "finding", "findings");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (value) => Number(value).toFixed(1);
const clip = (s, n) => {
  const t = String(s || "");
  return t.length > n ? t.slice(0, n) + "…" : t;
};
const days = (a, b) => (a === null || b === null ? null : Math.round((b - a) / 86400000));
const won = (v) => (v === null || v === undefined ? "—" : `${NF.format(v)}${EN ? " KRW" : "원"}`);
const routeName = (k) => ({ public: EN ? "Open competitive" : "공개경쟁", career: EN ? "Career" : "경력경쟁", term: EN ? "Fixed-term" : "임기제", unknown: EN ? "Unknown" : "미기재" }[k] || k);
const gradeName = (r) => (r === null ? "—" : `${r}${EN ? "" : "급"}`);

const T = {
  ko: {
    ready: (s) => `채용 ${NF.format(s.stats.rows)}건 · 구분 ${NF.format(s.stats.groups)} · 공고 미달 ${NF.format(s.stats.late)} · 위원 미달 ${NF.format(s.stats.panelShort)} · 유예 초과 ${NF.format(s.stats.deferLong)} · 기준일 ${s.ruleDate}`,
    empty: "채용 대장을 기다리는 중입니다.",
    noDoc: "판정할 채용 대장이 없습니다.",
    badHeader: "머리글에서 채용구분·직급·직무 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v} · 신호 8`,
    axesNote: (p) => `${p} / 8 신호 만점`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 발표와 임용 일정, 다음 공고의 준비입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      route_missing: { title: (d) => `채용구분이 없는 행 ${NF.format(d.n)}건`, text: () => `공개경쟁·경력경쟁·임기제 중 어느 갈래인지에 따라 공고 기한이 달라집니다.` },
      notice_missing: { title: (d) => `공고일이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 공고일이 없으면 20일·10일 기한을 셀 수 없습니다.` },
      notice_late: { title: (d) => `공고가 기한에 못 미친 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 공고일에서 ${d.route === "career" ? "접수 마감" : "시험일"}까지 ${NF.format(d.days)}일입니다. ${d.route === "career" ? "경력경쟁은 접수 마감 10일 전" : "공개경쟁은 시험일 20일 전"}까지 공고해야 합니다(임용시험령 제47조).` },
      notice_after_open: { title: (d) => `접수 시작 뒤에 공고한 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 접수 시작보다 ${NF.format(d.days)}일 늦게 공고했습니다. 응시자가 기한을 알 수 없습니다.` },
      media_missing: { title: (d) => `공고 매체가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 일간신문·방송·인터넷 등 어디에 공고했는지 남겨야 합니다(제47조제1항).` },
      items_short: { title: (d) => `공고 항목이 모자란 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 읽은 항목이 ${NF.format(d.items)}가지입니다. 시험과목·배점, 합격자 발표 시기, 접수 장소·기한을 함께 적어야 합니다.` },
      check_missing: { title: (d) => `결격 확인이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 임용 전에 결격사유를 확인한 기록이 없습니다(국가공무원법 제33조·제34조).` },
      fee_missing: { title: (d) => `응시수수료가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 수수료를 받았는지, 면제했는지 남겨야 합니다(제35조).` },
      fee_mismatch: { title: (d) => `수수료가 직급과 어긋난 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${gradeName(d.rank)}에 ${won(d.fee)}를 적었습니다. 기준은 ${won(d.need)}입니다(제35조제1항).` },
      open_missing: { title: (d) => `접수 시작일이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 접수 기간이 없으면 전형 순서를 확인할 수 없습니다.` },
      close_before_open: { title: (d) => `접수 마감이 시작보다 앞선 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 마감일이 시작일보다 ${NF.format(d.days)}일 앞섭니다.` },
      exam_before_close: { title: (d) => `시험일이 접수 마감보다 앞선 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 응시원서를 받기 전에 시험을 본 순서입니다.` },
      pass_before_exam: { title: (d) => `1차 발표가 시험일보다 앞선 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 시험 전에 합격자를 발표한 순서입니다.` },
      interview_before_pass: { title: (d) => `면접일이 1차 발표보다 앞선 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 서류·필기 합격자를 가리기 전에 면접을 본 순서입니다.` },
      members_missing: { title: (d) => `면접위원 수가 없는 행 ${NF.format(d.n)}건`, text: () => `위원 수를 적어야 2명(5급은 3명) 기준과 절반 이상 외부 기준을 확인할 수 있습니다.` },
      members_short: { title: (d) => `면접위원이 기준에 못 미친 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${gradeName(d.rank)} 면접위원이 ${NF.format(d.members)}명입니다. 기준은 ${NF.format(d.need)}명입니다(제13조제1항).` },
      outside_short: { title: (d) => `외부위원이 절반에 못 미친 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 위원 ${NF.format(d.members)}명 가운데 외부·타기관 ${NF.format(d.outside)}명입니다. 2분의 1 이상이어야 합니다(제13조제1항).` },
      seats_missing: { title: (d) => `선발인원이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 선발인원이 없으면 응시·합격 인원과 견줄 수 없습니다.` },
      applicants_short: { title: (d) => `응시인원이 선발인원에 못 미친 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 선발 ${NF.format(d.seats)}명에 응시 ${NF.format(d.applicants)}명입니다. 경력경쟁은 공고를 다시 할 수 있는 사유입니다(제47조제3항).` },
      selected_over: { title: (d) => `합격인원이 선발인원을 넘은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 선발 ${NF.format(d.seats)}명에 최종합격 ${NF.format(d.selected)}명입니다.` },
      announce_missing: { title: (d) => `합격 발표일이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 발표일이 없으면 임용의 앞뒤를 확인할 수 없습니다.` },
      announce_before_interview: { title: (d) => `면접 전에 합격자를 발표한 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 면접일보다 ${NF.format(d.days)}일 앞서 발표했습니다.` },
      appoint_missing: { title: (d) => `임용일이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 임용일도 유예 기록도 없습니다.` },
      appoint_early: { title: (d) => `합격 발표 전에 임용한 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 임용일이 발표일보다 ${NF.format(d.days)}일 앞섭니다.` },
      defer_invalid: { title: (d) => `유예 사유가 기준에 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 사유는 병역복무·학업·6개월 이상 장기요양·임신·출산·그 밖의 부득이한 경우입니다(임용령 제13조의2).` },
      defer_long: { title: (d) => `유예가 2년을 넘은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 유예 종료일이 명부 유효기간(2년)보다 ${NF.format(d.days)}일 뒤입니다. 병역복무 기간은 따로 봅니다.` },
      defer_end_missing: { title: (d) => `유예 종료일이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 유예 기간을 적어야 명부 유효기간 안인지 확인할 수 있습니다.` },
      oath_missing: { title: (d) => `시험위원 서약이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 위원의 서약서·회피 확인 기록이 없습니다(제13조제2항).` },
      record_missing: { title: (d) => `비고가 비어 있는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 전형 방식이나 특이사항이 남지 않았습니다.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 발표와 임용 일정, 다음 공고의 준비입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      notice: "공고일과 시험일(경력경쟁은 접수 마감일)을 다시 놓아 20일·10일을 채우고, 부득이하면 시험일을 미뤄 다시 공고한 뒤 그 사유를 남깁니다.",
      content: "공고에 과목·배점, 합격자 발표 시기, 접수 장소·기한을 모두 적고, 공고한 매체를 비고에 남깁니다.",
      qual: "임용 전 결격사유 확인 기록을 남기고, 응시수수료를 직급별 금액(1만·7천·5천원)으로 맞춥니다.",
      order: "접수 시작·마감, 시험, 1차 발표, 면접, 최종 발표, 임용의 날짜를 시간 순서대로 다시 맞춥니다.",
      panel: "면접위원을 2명(5급은 3명) 이상으로 채우고, 그 절반 이상을 다른 기관 공무원이나 민간인으로 위촉합니다.",
      select: "선발인원과 응시·합격 인원을 다시 세고, 응시가 모자라면 재공고 여부를, 합격이 넘으면 그 사유를 남깁니다.",
      appoint: "합격 발표 뒤에 임용하고, 유예는 다섯 가지 사유와 2년 유효기간 안에서만 적습니다.",
      record: "시험위원 서약서와 회피 확인을 받아 두고, 전형 방식과 특이사항을 비고에 남깁니다.",
    },
    report: (r) => [
      `채용 ${NF.format(r.stats.rows)}건(채용구분 ${NF.format(r.stats.groups)}갈래, 선발 ${NF.format(r.stats.seats)}명·응시 ${NF.format(r.stats.applicants)}명·합격 ${NF.format(r.stats.selected)}명)을 공고 시기, 공고 내용, 응시자격·수수료, 접수·전형 순서, 면접위원, 선발·합격, 임용·유예, 기록·서약의 여덟 신호에 견주었습니다(기준일 ${r.ruleDate}).`,
      `공고 기한에 못 미친 건은 ${NF.format(r.stats.late)}건이고 가장 짧은 공고 여유는 ${r.stats.minLead === null ? "—" : NF.format(r.stats.minLead) + "일"}입니다. 면접위원이 기준에 못 미친 건은 ${NF.format(r.stats.panelShort)}건, 외부위원이 절반에 못 미친 건은 ${NF.format(r.stats.outsideShort)}건입니다.`,
      `결격 확인이 없는 건은 ${NF.format(r.stats.unchecked)}건, 수수료가 직급과 어긋난 건은 ${NF.format(r.stats.feeMismatch)}건, 합격인원이 선발인원을 넘은 건은 ${NF.format(r.stats.selectedOver)}건, 응시가 선발에 못 미친 건은 ${NF.format(r.stats.applicantsShort)}건입니다. 임용일이 없는 건은 ${NF.format(r.stats.appointMissing)}건, 유예가 2년을 넘은 건은 ${NF.format(r.stats.deferLong)}건입니다.`,
      `지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이며, 행 점수 평균은 ${d1(r.stats.avgRow)}점, 가장 낮은 행은 ${r.stats.worst ? `${r.stats.worst.i}번 “${r.stats.worst.title}” ${d1(r.stats.worst.score)}점` : "—"}입니다. 판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `이 도구는 대장에 적힌 값만 셉니다. 누구를 뽑을지, 응시자 개인의 자격을 어떻게 볼지, 담당자의 책임을 정하지 않으며, 채용의 효력을 판정하지 않습니다. 공고 기한·위원 구성·수수료·유예 기간은 기관이 달리 정할 수 있고, 그 값이 있으면 그 값이 우선입니다. 이 페이지는 감사나 인사 처분이 아닙니다.`,
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedTxt: "텍스트를 저장했습니다.",
    savedJson: "JSON을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "2MB가 넘는 파일입니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}건을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}건`,
    stageNote: (full) => `${NF.format(full)} / ${NF.format(state ? state.stats.rows : 0)}건이 여덟 단계를 모두 채움`,
    distNote: (g, n) => `${NF.format(g)}개 구분 · ${NF.format(n)}건`,
    distLegend: "최소 여유는 그 갈래에서 공고일과 시험일(경력경쟁은 접수 마감일) 사이가 가장 짧은 날짜입니다. 임기제는 공고를 생략할 수 있어 여유 계산에서 뺍니다. 초과 표시는 공고 미달·위원 미달·수수료 불일치·합격 초과·결격 미확인이 있는 건을 센 것입니다.",
    distEmpty: "채용구분을 읽지 못했습니다.",
    identNote: (n) => `${NF.format(n)}건`,
    identEmpty: "조건에 맞는 건이 없습니다.",
    identHint: (n) => (n ? `${NF.format(n)}건을 보여 줍니다. “공고”는 공고일이 없거나 기한에 못 미친 건, “공고 내용”은 매체·항목이 빈 건, “자격·수수료”는 결격 확인이 없거나 수수료가 어긋난 건, “순서”는 접수·시험·발표·면접의 날짜가 뒤섞인 건, “위원”은 위원 수나 외부위원 비율이 모자란 건, “합격”은 선발·응시·합격 인원이나 발표일이 어긋난 건, “임용”은 임용일·유예 사유·기간이 어긋난 건, “기록”은 서약·비고가 빈 건입니다.` : "—"),
    band: {
      ready: "공고와 전형 순서를 지킨 대장 — 남은 것은 발표와 임용 일정",
      partial: "절차는 대체로 섰지만 공고 내용과 기록이 얇은 대장",
      poor: "아직 채용 대장이 아닌 목록 — 채용구분·직급·공고일부터 세우세요",
      blocked: "공고·위원·수수료가 기준을 벗어난 건이 있는 대장 — 그 건부터 보세요",
    },
    verdict: { notice: "공고 미비", content: "공고 내용 미비", qual: "자격·수수료 미비", order: "순서 미비", panel: "면접위원 미비", select: "선발 미비", appoint: "임용 미비", record: "기록 미비", clear: "정상" },
    countCell: (n) => (n ? `${NF.format(n)}` : "0"),
    leadCell: (c) => {
      if (c.leadDays === null || c.route === "term") return "—";
      return `${NF.format(c.leadDays)}일 / ${NF.format(c.needLead)}`;
    },
    panelCell: (c) => (c.members === null ? "—" : `${NF.format(c.members)}명 · 외부 ${c.outside === null ? "—" : NF.format(c.outside)}`),
    feeCell: (c) => (c.fee === null ? "—" : `${won(c.fee)}`),
    groupVerdict: (g) => (g.flagged ? (EN ? `flagged ${g.flagged}` : `지적 ${g.flagged}`) : (EN ? "clear" : "정상")),
  },
  en: {
    ready: (s) => `${pc(s.stats.rows)} · ${NF.format(s.stats.groups)} tracks · ${NF.format(s.stats.late)} short notice · ${NF.format(s.stats.panelShort)} short panel · ${NF.format(s.stats.deferLong)} long deferral · reference ${s.ruleDate}`,
    empty: "Waiting for a recruitment register.",
    noDoc: "No recruitment register to judge.",
    badHeader: "No route, grade or field column in the header. Put column names on the first line.",
    emptyTable: "The register has no rows to read.",
    scoreNote: (v) => `rules ${v} · 8 signals`,
    axesNote: (p) => `${p} / 8 signals full`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "No finding was raised. What remains is the results and appointment schedule, and the next announcement.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      route_missing: { title: (d) => `${NF.format(d.n)} rows without a recruitment route`, text: () => `Open competitive, career or fixed-term decides which notice deadline applies.` },
      notice_missing: { title: (d) => `${NF.format(d.n)} rows without a notice date`, text: (d) => `“${d.sample || "—"}” — without the notice date the 20-day and 10-day deadlines cannot be counted.` },
      notice_late: { title: (d) => `${NF.format(d.n)} rows with too little notice`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.days)} days from notice to ${d.route === "career" ? "the closing date" : "the exam"}. ${d.route === "career" ? "Career recruitment needs 10 days" : "Open recruitment needs 20 days"} (art. 47).` },
      notice_after_open: { title: (d) => `${NF.format(d.n)} rows announced after applications opened`, text: (d) => `“${d.sample || "—"}” — announced ${NF.format(d.days)} days after applications opened.` },
      media_missing: { title: (d) => `${NF.format(d.n)} rows without a notice channel`, text: (d) => `“${d.sample || "—"}” — record where it was announced: newspaper, broadcast or internet (art. 47(1)).` },
      items_short: { title: (d) => `${NF.format(d.n)} rows with incomplete notice items`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.items)} of the items were found. Subjects and points, results timing, and the application place and window belong together.` },
      check_missing: { title: (d) => `${NF.format(d.n)} rows without an eligibility check`, text: (d) => `“${d.sample || "—"}” — no record that disqualification grounds were checked (State Public Officials Act arts. 33–34).` },
      fee_missing: { title: (d) => `${NF.format(d.n)} rows without an application fee`, text: (d) => `“${d.sample || "—"}” — record whether a fee was taken or waived (art. 35).` },
      fee_mismatch: { title: (d) => `${NF.format(d.n)} rows whose fee does not match the grade`, text: (d) => `“${d.sample || "—"}” — ${gradeName(d.rank)} was charged ${won(d.fee)}; the standard is ${won(d.need)} (art. 35(1)).` },
      open_missing: { title: (d) => `${NF.format(d.n)} rows without an application opening date`, text: (d) => `“${d.sample || "—"}” — without the window the sequence cannot be checked.` },
      close_before_open: { title: (d) => `${NF.format(d.n)} rows closing before opening`, text: (d) => `“${d.sample || "—"}” — the closing date is ${NF.format(d.days)} days before the opening date.` },
      exam_before_close: { title: (d) => `${NF.format(d.n)} rows examined before applications closed`, text: (d) => `“${d.sample || "—"}” — the exam came before the application window ended.` },
      pass_before_exam: { title: (d) => `${NF.format(d.n)} rows passing candidates before the exam`, text: (d) => `“${d.sample || "—"}” — the first result was announced before the exam.` },
      interview_before_pass: { title: (d) => `${NF.format(d.n)} rows interviewing before the first pass`, text: (d) => `“${d.sample || "—"}” — the interview came before the document or written screening result.` },
      members_missing: { title: (d) => `${NF.format(d.n)} rows without a panel count`, text: () => `The panel count shows whether the two-member rule (three for grade 5 and above) and the half-outside rule hold.` },
      members_short: { title: (d) => `${NF.format(d.n)} rows with too small a panel`, text: (d) => `“${d.sample || "—"}” — ${gradeName(d.rank)} interview panel of ${NF.format(d.members)}; the standard is ${NF.format(d.need)} (art. 13(1)).` },
      outside_short: { title: (d) => `${NF.format(d.n)} rows with fewer than half outside members`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.outside)} outside members of ${NF.format(d.members)}. At least half must come from another agency or the private sector (art. 13(1)).` },
      seats_missing: { title: (d) => `${NF.format(d.n)} rows without a seat count`, text: (d) => `“${d.sample || "—"}” — without seats, applicants and selections cannot be compared.` },
      applicants_short: { title: (d) => `${NF.format(d.n)} rows with fewer applicants than seats`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.applicants)} applicants for ${NF.format(d.seats)} seats. For career recruitment this allows re-announcement (art. 47(3)).` },
      selected_over: { title: (d) => `${NF.format(d.n)} rows selecting more than the seats`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.selected)} selected for ${NF.format(d.seats)} seats.` },
      announce_missing: { title: (d) => `${NF.format(d.n)} rows without a results date`, text: (d) => `“${d.sample || "—"}” — without the results date the appointment cannot be placed after it.` },
      announce_before_interview: { title: (d) => `${NF.format(d.n)} rows announcing results before the interview`, text: (d) => `“${d.sample || "—"}” — announced ${NF.format(d.days)} days before the interview.` },
      appoint_missing: { title: (d) => `${NF.format(d.n)} rows without an appointment`, text: (d) => `“${d.sample || "—"}” — neither an appointment date nor a deferral is recorded.` },
      appoint_early: { title: (d) => `${NF.format(d.n)} rows appointing before the results`, text: (d) => `“${d.sample || "—"}” — the appointment is ${NF.format(d.days)} days before the results date.` },
      defer_invalid: { title: (d) => `${NF.format(d.n)} rows with a deferral ground outside the list`, text: (d) => `“${d.sample || "—"}” — the grounds are military service, study, illness over six months, pregnancy or childbirth, and other unavoidable cases (Appointment Decree art. 13-2).` },
      defer_long: { title: (d) => `${NF.format(d.n)} rows deferring beyond two years`, text: (d) => `“${d.sample || "—"}” — the deferral ends ${NF.format(d.days)} days beyond the two-year list validity. Military service is counted separately.` },
      defer_end_missing: { title: (d) => `${NF.format(d.n)} rows without a deferral end`, text: (d) => `“${d.sample || "—"}” — the end date shows whether the deferral stays inside the two-year validity.` },
      oath_missing: { title: (d) => `${NF.format(d.n)} rows without a panel oath`, text: (d) => `“${d.sample || "—"}” — no record of the panel's declaration or conflict check (art. 13(2)).` },
      record_missing: { title: (d) => `${NF.format(d.n)} rows with an empty note`, text: (d) => `“${d.sample || "—"}” — how the stages were run is not recorded.` },
    },
    fixLost: (v) => `−${d1(v)}`,
    fixEmpty: "No points were lost. What remains is the results and appointment schedule, and the next announcement.",
    fixNote: (n) => `${NF.format(n)} findings`,
    next: {
      notice: "Re-lay the notice and exam dates (or the closing date for career recruitment) to clear 20 or 10 days; if unavoidable, move the exam and announce again, recording why.",
      content: "Put subjects and points, the results timing, and the application place and window in the notice, and record the channel used.",
      qual: "Record the eligibility check before appointment and set the fee to the grade rate (10,000, 7,000 or 5,000 KRW).",
      order: "Re-align the dates of application opening and closing, exam, first result, interview, final result and appointment.",
      panel: "Fill the panel to two members (three for grade 5 and above) and appoint at least half from another agency or the private sector.",
      select: "Recount seats, applicants and selections; where applicants fell short, decide on re-announcement, and record why selections exceeded seats.",
      appoint: "Appoint after the results and keep any deferral within the five grounds and the two-year validity.",
      record: "Keep the panel's declaration and conflict check on file and record how the stages were run in the note.",
    },
    report: (r) => [
      `${pc(r.stats.rows)} (${NF.format(r.stats.groups)} tracks, ${NF.format(r.stats.seats)} seats, ${NF.format(r.stats.applicants)} applicants, ${NF.format(r.stats.selected)} selected) were judged on notice timing, notice content, eligibility and fee, application and stage sequence, interview panel, selection, appointment and deferral, and record and oath (reference ${r.ruleDate}).`,
      `${NF.format(r.stats.late)} posts fell short of the notice deadline; the shortest notice was ${r.stats.minLead === null ? "—" : NF.format(r.stats.minLead) + " days"}. ${NF.format(r.stats.panelShort)} had a panel below the standard and ${NF.format(r.stats.outsideShort)} had fewer than half outside members.`,
      `${NF.format(r.stats.unchecked)} had no eligibility check, ${NF.format(r.stats.feeMismatch)} had a fee that did not match the grade, ${NF.format(r.stats.selectedOver)} selected more than the seats, and ${NF.format(r.stats.applicantsShort)} had fewer applicants than seats. ${NF.format(r.stats.appointMissing)} have no appointment and ${NF.format(r.stats.deferLong)} defer beyond two years.`,
      `${NF.format(r.stats.findings)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low); the average row scores ${d1(r.stats.avgRow)} and the weakest row is ${r.stats.worst ? `#${r.stats.worst.i} “${r.stats.worst.title}” at ${d1(r.stats.worst.score)}` : "—"}. The verdict is ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `This tool counts only what is written in the register. It does not decide who is hired, re-judge an applicant's eligibility, assign responsibility, or rule on the validity of a recruitment. Deadlines, panel composition, fees and deferral periods may be set differently by the institution, and those values prevail. This page is not an audit or a disciplinary finding.`,
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedTxt: "Text saved.",
    savedJson: "JSON saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} posts`,
    stageNote: (full) => `${NF.format(full)} / ${NF.format(state ? state.stats.rows : 0)} fill all eight stages`,
    distNote: (g, n) => `${NF.format(g)} tracks · ${NF.format(n)} posts`,
    distLegend: "The minimum lead is the shortest gap between the notice and the exam (the closing date for career recruitment) in that track. Fixed-term posts may skip the notice and are left out of the lead. The flagged count covers short notice, a short panel, a fee mismatch, selections above seats and a missing eligibility check.",
    distEmpty: "No recruitment route could be read.",
    identNote: (n) => `${NF.format(n)} rows`,
    identEmpty: "No row matches the filter.",
    identHint: (n) => (n ? `${NF.format(n)} rows shown. “Notice” means a missing date or too little lead; “Content” a missing channel or items; “Eligibility” a missing check or a fee mismatch; “Sequence” dates out of order; “Panel” too few members or outside members; “Selection” seats, applicants, selections or the results date out of line; “Appointment” an appointment or deferral out of line; “Record” a missing oath or note.` : "—"),
    band: {
      ready: "A register that kept its notice and sequence — what remains is results and appointment",
      partial: "Procedure largely in place, but the notice content and record are thin",
      poor: "Not yet a recruitment register — build the route, grade and notice dates first",
      blocked: "Posts that missed notice, panel or fee standards — start with those",
    },
    verdict: { notice: "Notice", content: "Notice content", qual: "Eligibility", order: "Sequence", panel: "Panel", select: "Selection", appoint: "Appointment", record: "Record", clear: "Clear" },
    countCell: (n) => (n ? `${NF.format(n)}` : "0"),
    leadCell: (c) => {
      if (c.leadDays === null || c.route === "term") return "—";
      return `${NF.format(c.leadDays)} / ${NF.format(c.needLead)} d`;
    },
    panelCell: (c) => (c.members === null ? "—" : `${NF.format(c.members)} · out ${c.outside === null ? "—" : NF.format(c.outside)}`),
    feeCell: (c) => (c.fee === null ? "—" : won(c.fee)),
    groupVerdict: (g) => (g.flagged ? `flagged ${g.flagged}` : "clear"),
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows", "#k-due", "#k-appeal", "#k-money"]) $(id).textContent = "0";
  for (const id of ["#axis-bars", "#findings", "#row-chart", "#stage-grid", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#dist-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#stage-note").textContent = "—";
  $("#dist-note").textContent = "—";
  $("#dist-legend").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#ident-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value);
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max - 0.05).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderGroups(r);
  renderStages(r);
  renderIdentTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max - 0.05 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.rows.length || f.data.n || 0 };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rowScore) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title} — ${routeName(row.route)}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-due").textContent = t.countCell(r.stats.late);
  $("#k-appeal").textContent = t.countCell(r.stats.panelShort);
  $("#k-money").textContent = t.countCell(r.stats.deferLong);
}

function renderGroups(r) {
  const tb = $("#dist-table tbody");
  tb.innerHTML = "";
  $("#dist-note").textContent = r.groups.length ? t.distNote(r.groups.length, r.stats.rows) : t.distEmpty;
  $("#dist-legend").textContent = t.distLegend;
  for (const g of r.groups) {
    const tr = document.createElement("tr");
    if (g.flagged) tr.dataset.k = "over";
    const cells = [
      [routeName(g.key), ""],
      [NF.format(g.n), "num"],
      [NF.format(g.seats), "num"],
      [NF.format(g.applicants), "num"],
      [NF.format(g.selected), "num"],
      [g.lead === null ? "—" : `${NF.format(g.lead)}일`, "num"],
      [t.groupVerdict(g), g.flagged ? "over" : "ok"],
    ];
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls === "num") td.className = "num";
      else if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderStages(r) {
  const box = $("#stage-grid");
  box.innerHTML = "";

  const head = document.createElement("div");
  head.className = "qhead";
  const h0 = document.createElement("span");
  h0.textContent = EN ? "Post" : "채용";
  head.appendChild(h0);
  for (const st of STAGES) {
    const s = document.createElement("span");
    s.textContent = EN ? st.en : st.ko;
    head.appendChild(s);
  }
  const hVal = document.createElement("span");
  hVal.textContent = EN ? "Verdict" : "판정";
  head.appendChild(hVal);
  box.appendChild(head);

  let full = 0;
  for (const row of r.rows) {
    const st = stageOf(row);
    const c = classifyRow(row);
    const filled = Object.values(st).filter(Boolean).length;
    if (filled === 8) full++;
    const verdict = rowVerdict(row);
    const el = document.createElement("div");
    el.className = "qrow";
    el.dataset.k = filled === 8 ? "ok" : "short";
    el.title = `${row.jobRaw || row.clsRaw} — ${t.verdict[verdict] || verdict}`;
    const name = document.createElement("span");
    name.className = "qrow__name";
    name.textContent = clip(row.jobRaw || row.clsRaw || "—", 16);
    el.appendChild(name);
    for (const stage of STAGES) {
      const cell = document.createElement("span");
      cell.className = "cell";
      const late = (stage.key === "notice" && c.leadShort) ||
        (stage.key === "select" && c.selectedOver) ||
        (stage.key === "appoint" && c.appointBeforeAnnounce);
      cell.dataset.k = late ? "late" : "stage";
      cell.dataset.on = st[stage.key] ? "1" : "0";
      cell.style.margin = "0 auto";
      el.appendChild(cell);
    }
    const val = document.createElement("span");
    val.className = "qrow__val";
    val.textContent = t.verdict[verdict] || verdict;
    el.appendChild(val);
    box.appendChild(el);
  }
  $("#stage-note").textContent = t.stageNote(full);
}

function flagsOf(row) {
  const c = classifyRow(row);
  return {
    notice: !c.hasNotice || c.leadShort || c.noticeAfterOpen,
    content: !c.hasMedia || !c.hasItems,
    qual: !c.checked || c.feeMismatch || !c.hasFee,
    order: !c.hasOpen || c.closeBeforeOpen || c.examBeforeClose || c.passBeforeExam || c.interviewBeforePass,
    panel: !c.hasMembers || c.panelShort || (c.hasMembers && c.hasOutside && c.outsideShort),
    select: !c.hasSeats || c.selectedOver || c.applicantsShort || !c.hasAnnounce,
    appoint: (!c.hasAppoint && !c.hasDefer) || c.appointBeforeAnnounce || c.deferInvalid || c.deferLong,
    record: !c.sworn || !c.hasNote,
  };
}

function renderIdentTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const rows = r.rows.filter((row) => (codeFilter === "all" ? true : flagsOf(row)[codeFilter]));
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 6;
    td.textContent = t.identEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const c = classifyRow(row);
    const verdict = rowVerdict(row);
    const cells = [
      [clip(row.jobRaw || row.clsRaw || "—", 22), ""],
      [c.notice === null ? "—" : fmtDate(c.notice), c.notice === null ? "bad" : ""],
      [t.leadCell(c), c.leadShort ? "bad" : ""],
      [t.panelCell(c), !c.hasMembers || c.panelShort || (c.hasMembers && c.hasOutside && c.outsideShort) ? "bad" : ""],
      [t.feeCell(c), c.feeMismatch || !c.hasFee ? "bad" : ""],
      [t.verdict[verdict] || verdict, verdict === "clear" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    const n = t.next[s.key];
    next.textContent = typeof n === "function" ? n(r) : n;
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg2[data-code]").forEach((b) => {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderIdentTable(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-txt").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("hireline-report.txt", t.report(state).join("\n") + "\n", "text/plain;charset=utf-8");
    $("#report-status").textContent = t.savedTxt;
  });
  $("#export-json").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const payload = {
      tool: "hireline", version: state.version, ruleDate: state.ruleDate,
      score: state.score, grade: state.grade, band: state.band, axes: state.axes,
      stats: state.stats, groups: state.groups,
      findings: state.findings.map((f) => ({ code: f.code, severity: f.severity, rows: f.rows, data: f.data })),
      rows: state.rowScore,
    };
    download("hireline-register.json", JSON.stringify(payload, null, 2) + "\n", "application/json;charset=utf-8");
    $("#report-status").textContent = t.savedJson;
  });
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Recruitment register review — Hireline" : "공개채용 대장 판정 — Hireline"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("hireline-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("hireline-register.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
