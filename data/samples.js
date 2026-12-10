/*!
 * samples.js — Hireline 표본 대장. 모두 가상의 값이며 실제 응시자·기관과 관계가 없습니다.
 */

const HEAD_KO = "공고일,공고매체,공고항목,채용구분,직급,직무,선발인원,접수시작,접수마감,시험일,1차발표,면접일,면접위원수,외부위원수,응시수수료,응시인원,최종합격인원,합격발표일,임용일,임용유예,유예종료일,결격확인,서약,비고";

const HEAD_EN = "Notice date,Media,Notice items,Route,Grade,Field,Seats,Apply opens,Apply closes,Exam,First pass,Interview,Panel,Outside,Fee,Applicants,Selected,Results,Appointed,Deferral,Deferral end,Eligibility check,Oath,Note";

const BAD_KO = [
  "2026-09-01,나라일터·일간신문,과목·배점·발표시기·접수기한,공개경쟁,5급,기록연구,3,2026-09-15,2026-09-21,2026-09-26,2026-10-20,2026-11-03,3,2,10000,42,3,2026-11-12,2026-12-01,-,-,완료,서약,면접 3인 중 2인 외부",
  "2026-09-10,기관 홈페이지,과목·배점·접수기한,공개경쟁,7급,행정,2,2026-09-18,2026-09-24,2026-09-28,2026-10-16,2026-10-27,3,1,7000,55,2,2026-11-05,2026-11-24,-,-,완료,서약,",
  "2026-08-20,나라일터,접수기한,경력경쟁,9급,전산,1,2026-08-24,2026-09-10,-,2026-09-18,2026-09-25,2,1,5000,8,1,2026-10-02,2026-10-15,-,-,완료,서약,서류·면접 전형",
  "2026-09-05,나라일터·일간신문,과목·배점·발표시기·접수기한,공개경쟁,5급,법무,2,2026-09-16,2026-09-22,2026-10-02,2026-10-28,2026-11-05,2,1,10000,40,2,2026-11-18,2026-12-10,-,-,완료,서약,면접위원 2인",
  "2026-08-25,기관 홈페이지,과목·배점·발표시기,공개경쟁,7급,시설,3,2026-09-01,2026-09-08,2026-09-20,2026-10-12,2026-10-22,3,0,5000,60,3,2026-11-02,2026-11-20,-,-,완료,서약,",
  "2026-09-02,나라일터,과목·배점·발표시기·접수기한,공개경쟁,9급,기록관리,2,2026-09-10,2026-09-17,2026-09-29,2026-10-20,2026-10-05,3,2,5000,1,2,2026-10-01,2026-11-03,-,-,미확인,서약,면접일 재확인 필요",
  "2026-09-08,기관 홈페이지,과목·배점·발표시기·접수기한,공개경쟁,6급,회계,3,2026-09-17,2026-09-24,2026-10-06,2026-10-27,2026-11-04,3,2,7000,51,4,2026-11-13,2026-12-02,-,-,완료,",
  "2026-09-12,나라일터·일간신문,과목·배점·발표시기·접수기한,공개경쟁,8급,우정,1,2026-09-21,2026-09-28,2026-10-12,2026-11-02,2026-11-10,2,1,5000,33,1,2026-11-10,2026-11-01,-,-,완료,서약,임용일 정정",
  "2026-09-15,나라일터,과목·배점·발표시기·접수기한,공개경쟁,7급,세무,2,2026-09-23,2026-09-30,2026-10-14,2026-11-03,2026-11-11,3,2,7000,47,2,2026-10-30,,학업,2029-03-01,완료,서약,대학원 재학",
  "2026-08-28,기관 홈페이지,과목·배점·발표시기,경력경쟁,9급,사서,3,2026-09-04,2026-09-11,2026-09-23,2026-10-14,2026-10-22,2,1,5000,2,2,2026-11-03,2026-11-17,-,-,완료,서약,재공고 검토",
  "2026-09-18,,과목·배점,공개경쟁,7급,통계,2,2026-09-25,2026-10-02,2026-10-16,2026-11-06,2026-11-13,3,2,7000,38,2,2026-11-24,2026-12-08,-,-,완료,,공고 매체 확인 필요",
  "2026-09-20,나라일터,과목·배점·발표시기·접수기한,공개경쟁,6급,감사,2,2026-09-15,2026-09-12,2026-10-12,2026-11-02,2026-11-09,3,2,7000,44,2,2026-11-20,2026-12-04,-,-,완료,서약,접수기간 정정",
];

const BAD_EN = [
  "2026-09-01,Job portal and daily paper,Subjects and points · results date · application window,Open competitive,Grade 5,Records research,3,2026-09-15,2026-09-21,2026-09-26,2026-10-20,2026-11-03,3,2,10000,42,3,2026-11-12,2026-12-01,-,-,Confirmed,Sworn,Two of three panel members outside",
  "2026-09-10,Agency website,Subjects and points · application window,Open competitive,Grade 7,Administration,2,2026-09-18,2026-09-24,2026-09-28,2026-10-16,2026-10-27,3,1,7000,55,2,2026-11-05,2026-11-24,-,-,Confirmed,Sworn,",
  "2026-08-20,Job portal,Application window,Career,Grade 9,IT,1,2026-08-24,2026-09-10,-,2026-09-18,2026-09-25,2,1,5000,8,1,2026-10-02,2026-10-15,-,-,Confirmed,Sworn,Document and interview stages",
  "2026-09-05,Job portal and daily paper,Subjects and points · results date · application window,Open competitive,Grade 5,Legal,2,2026-09-16,2026-09-22,2026-10-02,2026-10-28,2026-11-05,2,1,10000,40,2,2026-11-18,2026-12-10,-,-,Confirmed,Sworn,Panel of two",
  "2026-08-25,Agency website,Subjects and points · results date,Open competitive,Grade 7,Facilities,3,2026-09-01,2026-09-08,2026-09-20,2026-10-12,2026-10-22,3,0,5000,60,3,2026-11-02,2026-11-20,-,-,Confirmed,Sworn,",
  "2026-09-02,Job portal,Subjects and points · results date · application window,Open competitive,Grade 9,Records,2,2026-09-10,2026-09-17,2026-09-29,2026-10-20,2026-10-05,3,2,5000,1,2,2026-10-01,2026-11-03,-,-,Not checked,Sworn,Interview date to confirm",
  "2026-09-08,Agency website,Subjects and points · results date · application window,Open competitive,Grade 6,Accounting,3,2026-09-17,2026-09-24,2026-10-06,2026-10-27,2026-11-04,3,2,7000,51,4,2026-11-13,2026-12-02,-,-,Confirmed,",
  "2026-09-12,Job portal and daily paper,Subjects and points · results date · application window,Open competitive,Grade 8,Postal,1,2026-09-21,2026-09-28,2026-10-12,2026-11-02,2026-11-10,2,1,5000,33,1,2026-11-10,2026-11-01,-,-,Confirmed,Sworn,Appointment date corrected",
  "2026-09-15,Job portal,Subjects and points · results date · application window,Open competitive,Grade 7,Tax,2,2026-09-23,2026-09-30,2026-10-14,2026-11-03,2026-11-11,3,2,7000,47,2,2026-10-30,,Study,2029-03-01,Confirmed,Sworn,Graduate school",
  "2026-08-28,Agency website,Subjects and points · results date,Career,Grade 9,Library,3,2026-09-04,2026-09-11,2026-09-23,2026-10-14,2026-10-22,2,1,5000,2,2,2026-11-03,2026-11-17,-,-,Confirmed,Sworn,Re-announcement under review",
  "2026-09-18,,Subjects and points,Open competitive,Grade 7,Statistics,2,2026-09-25,2026-10-02,2026-10-16,2026-11-06,2026-11-13,3,2,7000,38,2,2026-11-24,2026-12-08,-,-,Confirmed,,Notice channel to confirm",
  "2026-09-20,Job portal,Subjects and points · results date · application window,Open competitive,Grade 6,Audit,2,2026-09-15,2026-09-12,2026-10-12,2026-11-02,2026-11-09,3,2,7000,44,2,2026-11-20,2026-12-04,-,-,Confirmed,Sworn,Application window corrected",
];

const CLEAN_KO = [
  "2026-09-01,나라일터·일간신문,과목·배점·발표시기·접수기한,공개경쟁,5급,기록연구,2,2026-09-15,2026-09-21,2026-09-26,2026-10-20,2026-11-03,3,2,10000,38,2,2026-11-12,2026-12-01,-,-,완료,서약,면접 3인 중 2인 외부",
  "2026-09-03,기관 홈페이지,과목·배점·발표시기·접수기한,공개경쟁,7급,행정,3,2026-09-14,2026-09-21,2026-10-02,2026-10-26,2026-11-04,3,2,7000,64,3,2026-11-16,2026-12-07,-,-,완료,서약,면접 3인 중 2인 외부",
  "2026-08-18,나라일터,과목·배점·발표시기·접수기한,경력경쟁,9급,전산,1,2026-08-24,2026-09-07,2026-09-16,2026-09-24,2026-10-06,2,1,5000,11,1,2026-10-14,2026-10-28,-,-,완료,서약,서류·면접 전형",
  "2026-09-07,나라일터·일간신문,과목·배점·발표시기·접수기한,공개경쟁,9급,기록관리,4,2026-09-16,2026-09-23,2026-10-05,2026-10-28,2026-11-06,3,2,5000,96,4,2026-11-18,2026-12-09,-,-,완료,서약,면접 3인 중 2인 외부",
  "2026-09-10,기관 홈페이지,과목·배점·발표시기·접수기한,공개경쟁,6급,회계,1,2026-09-21,2026-09-28,2026-10-12,2026-11-02,2026-11-10,3,2,7000,24,1,2026-11-20,2026-12-14,-,-,완료,서약,면접 3인 중 2인 외부",
  "2026-09-14,나라일터,과목·배점·발표시기·접수기한,공개경쟁,8급,우정,2,2026-09-23,2026-09-30,2026-10-14,2026-11-04,2026-11-12,2,1,5000,41,2,2026-11-24,2026-12-15,-,-,완료,서약,면접 2인 중 1인 외부",
  "2026-09-15,나라일터·일간신문,과목·배점·발표시기·접수기한,공개경쟁,7급,세무,2,2026-09-24,2026-10-01,2026-10-15,2026-11-05,2026-11-13,3,2,7000,53,2,2026-11-25,2026-12-16,-,-,완료,서약,면접 3인 중 2인 외부",
  "2026-08-24,기관 홈페이지,과목·배점·발표시기·접수기한,경력경쟁,9급,사서,1,2026-08-31,2026-09-10,2026-09-18,2026-09-28,2026-10-08,2,1,5000,9,1,2026-10-16,2026-10-30,-,-,완료,서약,서류·면접 전형",
];

const CLEAN_EN = [
  "2026-09-01,Job portal and daily paper,Subjects and points · results date · application window,Open competitive,Grade 5,Records research,2,2026-09-15,2026-09-21,2026-09-26,2026-10-20,2026-11-03,3,2,10000,38,2,2026-11-12,2026-12-01,-,-,Confirmed,Sworn,Two of three panel members outside",
  "2026-09-03,Agency website,Subjects and points · results date · application window,Open competitive,Grade 7,Administration,3,2026-09-14,2026-09-21,2026-10-02,2026-10-26,2026-11-04,3,2,7000,64,3,2026-11-16,2026-12-07,-,-,Confirmed,Sworn,Two of three panel members outside",
  "2026-08-18,Job portal,Subjects and points · results date · application window,Career,Grade 9,IT,1,2026-08-24,2026-09-07,2026-09-16,2026-09-24,2026-10-06,2,1,5000,11,1,2026-10-14,2026-10-28,-,-,Confirmed,Sworn,Document and interview stages",
  "2026-09-07,Job portal and daily paper,Subjects and points · results date · application window,Open competitive,Grade 9,Records,4,2026-09-16,2026-09-23,2026-10-05,2026-10-28,2026-11-06,3,2,5000,96,4,2026-11-18,2026-12-09,-,-,Confirmed,Sworn,Two of three panel members outside",
  "2026-09-10,Agency website,Subjects and points · results date · application window,Open competitive,Grade 6,Accounting,1,2026-09-21,2026-09-28,2026-10-12,2026-11-02,2026-11-10,3,2,7000,24,1,2026-11-20,2026-12-14,-,-,Confirmed,Sworn,Two of three panel members outside",
  "2026-09-14,Job portal,Subjects and points · results date · application window,Open competitive,Grade 8,Postal,2,2026-09-23,2026-09-30,2026-10-14,2026-11-04,2026-11-12,2,1,5000,41,2,2026-11-24,2026-12-15,-,-,Confirmed,Sworn,One of two panel members outside",
  "2026-09-15,Job portal and daily paper,Subjects and points · results date · application window,Open competitive,Grade 7,Tax,2,2026-09-24,2026-10-01,2026-10-15,2026-11-05,2026-11-13,3,2,7000,53,2,2026-11-25,2026-12-16,-,-,Confirmed,Sworn,Two of three panel members outside",
  "2026-08-24,Agency website,Subjects and points · results date · application window,Career,Grade 9,Library,1,2026-08-31,2026-09-10,2026-09-18,2026-09-28,2026-10-08,2,1,5000,9,1,2026-10-16,2026-10-30,-,-,Confirmed,Sworn,Document and interview stages",
];

export const SAMPLE_BAD_KO = [HEAD_KO, ...BAD_KO].join("\n");
export const SAMPLE_CLEAN_KO = [HEAD_KO, ...CLEAN_KO].join("\n");
export const SAMPLE_BAD_EN = [HEAD_EN, ...BAD_EN].join("\n");
export const SAMPLE_CLEAN_EN = [HEAD_EN, ...CLEAN_EN].join("\n");

export function sample(kind, lang = "ko") {
  const en = lang === "en";
  if (kind === "clean") return en ? SAMPLE_CLEAN_EN : SAMPLE_CLEAN_KO;
  return en ? SAMPLE_BAD_EN : SAMPLE_BAD_KO;
}
