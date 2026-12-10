import { describe, it, expect } from "vitest";
import {
  analyze, parseDate, numOf, fmtDate, addDays, daysBetween, classifyRow, rowVerdict, stageOf,
  toCsv, gradeOf, bandOf, AXES, STAGES, LIMITS, parseTable, parseCsvLine, RULE_DATE, TODAY,
  classRank, routeOf, expectedFee, deferReason, itemCount, groupsOf,
} from "../assets/hire.js";
import {
  SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN,
} from "../data/samples.js";

const bad = analyze(SAMPLE_BAD_KO);
const clean = analyze(SAMPLE_CLEAN_KO);
const badEn = analyze(SAMPLE_BAD_EN);
const cleanEn = analyze(SAMPLE_CLEAN_EN);

const row = (over = {}) => ({
  noticeRaw: "2026-09-01", mediaRaw: "나라일터", itemsRaw: "과목·배점·발표시기·접수기한",
  routeRaw: "공개경쟁", clsRaw: "5급", jobRaw: "기록연구", seatsRaw: "2",
  openRaw: "2026-09-15", closeRaw: "2026-09-21", examRaw: "2026-09-26",
  pass1Raw: "2026-10-20", interviewRaw: "2026-11-03", membersRaw: "3", outsideRaw: "2",
  feeRaw: "10000", applicantsRaw: "30", selectedRaw: "2", announceRaw: "2026-11-12",
  appointRaw: "2026-12-01", deferRaw: "", deferEndRaw: "", checkRaw: "완료",
  oathRaw: "서약", noteRaw: "면접 3인 중 2인 외부",
  ...over,
});

describe("값 해석", () => {
  it("날짜 세 표기를 같은 날로 읽는다", () => {
    expect(parseDate("2026-09-01")).toBe(Date.UTC(2026, 8, 1));
    expect(parseDate("2026.9.1.")).toBe(Date.UTC(2026, 8, 1));
    expect(parseDate("2026년 9월 1일")).toBe(Date.UTC(2026, 8, 1));
    expect(parseDate("09/01")).toBeNull();
  });

  it("숫자와 빈칸을 읽는다", () => {
    expect(numOf("10,000원")).toBe(10000);
    expect(numOf("2명")).toBe(2);
    expect(numOf("없음")).toBeNull();
    expect(numOf("")).toBeNull();
  });

  it("날짜를 더하고 사이를 센다", () => {
    expect(fmtDate(addDays(Date.UTC(2026, 8, 1), 25))).toBe("2026-09-26");
    expect(daysBetween(Date.UTC(2026, 8, 1), Date.UTC(2026, 8, 21))).toBe(20);
  });

  it("규정 숫자와 신호 구성이 맞는다", () => {
    expect(LIMITS.noticePublic).toBe(20);
    expect(LIMITS.noticeCareer).toBe(10);
    expect(LIMITS.panelMin).toBe(2);
    expect(LIMITS.panelMinFive).toBe(3);
    expect(LIMITS.deferYears).toBe(2);
    expect(LIMITS.fee.five).toBe(10000);
    expect(LIMITS.fee.six).toBe(7000);
    expect(LIMITS.fee.eight).toBe(5000);
    expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100);
    expect(AXES.find((a) => a.key === "panel").max).toBe(16);
    expect(STAGES.length).toBe(8);
    expect(RULE_DATE).toBe("2026-12-10");
  });

  it("쉼표·탭과 따옴표를 읽는다", () => {
    expect(parseCsvLine('a,"b,c",d', ",")).toEqual(["a", "b,c", "d"]);
    const t = parseTable("채용구분\t직급\t직무\n공개경쟁\t7급\t행정");
    expect(t.ok).toBe(true);
    expect(t.rows[0].jobRaw).toBe("행정");
  });
});

describe("직급·채용구분·유예", () => {
  it("직급에서 숫자를 꺼낸다", () => {
    expect(classRank("5급")).toBe(5);
    expect(classRank("9급(상당)")).toBe(9);
    expect(classRank("연구관")).toBeNull();
    expect(classRank("")).toBeNull();
  });

  it("직급별 수수료를 정한다", () => {
    expect(expectedFee(5)).toBe(10000);
    expect(expectedFee(7)).toBe(7000);
    expect(expectedFee(9)).toBe(5000);
    expect(expectedFee(null)).toBeNull();
  });

  it("채용구분을 세 갈래로 읽는다", () => {
    expect(routeOf("공개경쟁")).toBe("public");
    expect(routeOf("경력경쟁")).toBe("career");
    expect(routeOf("임기제")).toBe("term");
    expect(routeOf("")).toBeNull();
  });

  it("유예 사유 다섯 가지를 읽는다", () => {
    expect(deferReason("병역복무")).toBe("military");
    expect(deferReason("학업")).toBe("study");
    expect(deferReason("6개월 이상 장기요양")).toBe("illness");
    expect(deferReason("임신·출산")).toBe("birth");
    expect(deferReason("부득이한 사정")).toBe("other");
    expect(deferReason("개인 사정")).toBeNull();
  });

  it("공고 항목을 센다", () => {
    expect(itemCount("과목·배점·발표시기·접수기한")).toBe(3);
    expect(itemCount("접수기한")).toBe(1);
    expect(itemCount("")).toBe(0);
  });
});

describe("행 판정", () => {
  it("바로 선 행은 지적이 없다", () => {
    const c = classifyRow(row());
    expect(c.leadDays).toBe(25);
    expect(c.leadShort).toBe(false);
    expect(c.panelShort).toBe(false);
    expect(c.outsideShort).toBe(false);
    expect(c.feeMismatch).toBe(false);
    expect(rowVerdict(row())).toBe("clear");
    expect(Object.values(stageOf(row())).filter(Boolean).length).toBe(8);
  });

  it("공고가 20일을 못 채운 행을 잡는다", () => {
    const c = classifyRow(row({ examRaw: "2026-09-18" }));
    expect(c.leadDays).toBe(17);
    expect(c.leadShort).toBe(true);
    expect(rowVerdict(row({ examRaw: "2026-09-18" }))).toBe("notice");
  });

  it("경력경쟁은 접수 마감 10일로 센다", () => {
    const c = classifyRow(row({ routeRaw: "경력경쟁", closeRaw: "2026-09-08", examRaw: "" }));
    expect(c.leadDays).toBe(7);
    expect(c.leadShort).toBe(true);
    expect(classifyRow(row({ routeRaw: "경력경쟁", closeRaw: "2026-09-11" })).leadShort).toBe(false);
  });

  it("5급 면접위원 두 명을 모자람으로 잡는다", () => {
    const c = classifyRow(row({ membersRaw: "2", outsideRaw: "1" }));
    expect(c.needMembers).toBe(3);
    expect(c.panelShort).toBe(true);
    expect(rowVerdict(row({ membersRaw: "2" }))).toBe("panel");
    expect(classifyRow(row({ clsRaw: "7급", membersRaw: "2", outsideRaw: "1" })).panelShort).toBe(false);
  });

  it("외부위원 절반 미만을 잡는다", () => {
    const c = classifyRow(row({ membersRaw: "4", outsideRaw: "1" }));
    expect(c.outsideShort).toBe(true);
    expect(classifyRow(row({ membersRaw: "4", outsideRaw: "2" })).outsideShort).toBe(false);
  });

  it("직급과 어긋난 수수료를 잡는다", () => {
    const c = classifyRow(row({ clsRaw: "7급", feeRaw: "5000" }));
    expect(c.feeMismatch).toBe(true);
    expect(rowVerdict(row({ clsRaw: "7급", feeRaw: "5000" }))).toBe("qual");
    expect(classifyRow(row({ clsRaw: "7급", feeRaw: "7000" })).feeMismatch).toBe(false);
  });

  it("결격 확인이 빈 행을 잡는다", () => {
    expect(classifyRow(row({ checkRaw: "" })).checked).toBe(false);
    expect(rowVerdict(row({ checkRaw: "" }))).toBe("qual");
  });

  it("합격인원이 선발인원을 넘은 행을 잡는다", () => {
    const c = classifyRow(row({ seatsRaw: "2", selectedRaw: "4" }));
    expect(c.selectedOver).toBe(true);
    expect(rowVerdict(row({ selectedRaw: "4" }))).toBe("select");
  });

  it("합격 발표보다 앞선 임용을 잡는다", () => {
    const c = classifyRow(row({ announceRaw: "2026-11-12", appointRaw: "2026-11-01" }));
    expect(c.appointBeforeAnnounce).toBe(true);
    expect(rowVerdict(row({ appointRaw: "2026-11-01" }))).toBe("appoint");
  });

  it("2년을 넘는 유예를 잡는다", () => {
    const c = classifyRow(row({ announceRaw: "2026-10-30", appointRaw: "", deferRaw: "학업", deferEndRaw: "2029-03-01" }));
    expect(c.hasDefer).toBe(true);
    expect(c.deferLong).toBe(true);
    expect(classifyRow(row({ announceRaw: "2026-10-30", appointRaw: "", deferRaw: "학업", deferEndRaw: "2028-09-01" })).deferLong).toBe(false);
  });

  it("접수 마감이 시작보다 앞선 행을 잡는다", () => {
    expect(classifyRow(row({ openRaw: "2026-09-15", closeRaw: "2026-09-12" })).closeBeforeOpen).toBe(true);
    expect(rowVerdict(row({ openRaw: "2026-09-15", closeRaw: "2026-09-12" }))).toBe("order");
  });

  it("채용구분별로 묶는다", () => {
    const g = groupsOf([row(), row({ jobRaw: "행정", routeRaw: "경력경쟁" }), row({ jobRaw: "전산", routeRaw: "경력경쟁" })]);
    expect(g.length).toBe(2);
    expect(g.find((x) => x.key === "public").n).toBe(1);
    expect(g.find((x) => x.key === "career").n).toBe(2);
  });
});

describe("대장 판정", () => {
  it("표본 대장을 계산한다", () => {
    expect(bad.ok).toBe(true);
    expect(bad.stats.rows).toBe(12);
    expect(bad.stats.groups).toBe(2);
    expect(bad.score).toBeCloseTo(75.7, 5);
    expect(bad.grade).toBe("B");
    expect(bad.band).toBe("blocked");
    expect(bad.findings.length).toBe(17);
    expect(bad.stats.highCount).toBe(6);
    expect(bad.stats.medCount).toBe(7);
    expect(bad.stats.lowCount).toBe(4);
    expect(bad.stats.late).toBe(1);
    expect(bad.stats.panelShort).toBe(1);
    expect(bad.stats.outsideShort).toBe(2);
    expect(bad.stats.unchecked).toBe(1);
    expect(bad.stats.feeMismatch).toBe(1);
    expect(bad.stats.selectedOver).toBe(1);
    expect(bad.stats.applicantsShort).toBe(2);
    expect(bad.stats.deferLong).toBe(1);
    expect(bad.stats.unsworn).toBe(2);
    expect(bad.stats.minLead).toBe(14);
    expect(bad.stats.avgRow).toBeCloseTo(93.1, 1);
  });

  it("바로 선 대장은 100점이다", () => {
    expect(clean.score).toBe(100);
    expect(clean.grade).toBe("A+");
    expect(clean.findings.length).toBe(0);
    expect(clean.band).toBe("ready");
  });

  it("영문판이 같은 수치를 낸다", () => {
    expect(badEn.score).toBe(bad.score);
    expect(badEn.findings.length).toBe(bad.findings.length);
    expect(badEn.stats.late).toBe(1);
    expect(badEn.stats.panelShort).toBe(1);
    expect(cleanEn.score).toBe(100);
    expect(cleanEn.findings.length).toBe(0);
  });

  it("머리글이 없으면 오류를 낸다", () => {
    expect(analyze("가,나,다\n1,2,3").error).toBe("header");
    expect(analyze("").error).toBe("empty");
  });

  it("지적을 심각도 순으로 놓는다", () => {
    const order = { high: 0, med: 1, low: 2 };
    const ranks = bad.findings.map((f) => order[f.severity]);
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
  });

  it("행 점수는 가장 약한 행을 남긴다", () => {
    expect(bad.rowScore.length).toBe(12);
    expect(bad.stats.worst.score).toBeLessThanOrEqual(bad.stats.best.score);
    expect(bad.stats.worst.title).toBeTruthy();
  });

  it("CSV로 같은 수의 행을 내보낸다", () => {
    const csv = toCsv(bad, "ko");
    expect(csv.split("\n").filter((l) => l.trim()).length).toBe(13);
    expect(csv.split("\n")[0]).toContain("채용구분");
    expect(toCsv(bad, "en").split("\n")[0]).toContain("Route");
  });

  it("등급 경계가 규칙과 맞는다", () => {
    expect(gradeOf(95)).toBe("A+");
    expect(gradeOf(75.7)).toBe("B");
    expect(gradeOf(59.9)).toBe("D");
    expect(bandOf(95)).toBe("ready");
    expect(bandOf(80)).toBe("partial");
    expect(bandOf(95, true)).toBe("blocked");
  });
});
