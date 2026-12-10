/*!
 * i18n.js — KO/EN bilingual overlay, zero network requests. (i18n.template v2.1 런타임)
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Language resolution: ?lang=ko|en → localStorage i18n-lang → timezone/language.
 */
(function () {
  'use strict';

  var DICT = {
"Hireline — 채용은 공고에서 임용까지, 순서로 남는다": "Hireline — a hire is remembered by its dates",
"채용 대장 넣기로 바로 가기": "Skip to the recruitment register",
"Hireline 홈": "Hireline home",
"공개채용 절차 점검": "Recruitment procedure check",
"주요 섹션": "Main sections",
"채용 대장": "Recruitment register",
"판정": "Verdict",
"직무별": "By post",
"할 일": "To do",
"보고서": "Report",
"기준": "Rules",
"합격은 점수로 정해지지만": "A pass is decided by scores",
"절차는 날짜로 남는다": "but the procedure is remembered by dates",
"공개경쟁채용시험은 시험일 20일 전까지, 경력경쟁채용시험은 접수 마감 10일 전까지 공고해야 합니다. 면접위원은 2명 이상(5급 이상은 3명 이상)이고 그 절반 이상은 다른 기관 공무원이나 민간인이어야 하며, 응시수수료는 5급 1만원·6·7급 7천원·8·9급 5천원입니다. 합격 발표 뒤에 임용하고, 유예는 채용후보자 명부의 유효기간 2년 안에서만 할 수 있습니다. 이 도구는 기관의 채용 대장을 여덟 신호에 견주어, 공고가 늦은 줄, 위원이 모자란 줄, 수수료가 어긋난 줄, 임용일이 발표보다 앞선 줄을 행 번호로 먼저 짚습니다. 채용 대장은 저장되지도 전송되지도 않습니다.": "Open competitive recruitment must be announced at least 20 days before the exam and career recruitment at least 10 days before applications close. The interview panel has two or more members (three or more for grade 5 and above), and at least half must come from another agency or the private sector. The application fee is 10,000 KRW for grade 5 and above, 7,000 for grades 6 and 7, and 5,000 for grades 8 and 9. Appointment follows the results, and a deferral can only run within the two-year validity of the candidate list. This tool sets an institution's recruitment register against eight signals and points, row by row, to the announcement that came too late, the panel that fell short, the fee that does not match the grade, and the appointment dated before the results. The register is neither stored nor sent.",
"바로 판정하기": "Try the sample",
"내 채용 대장 넣기": "Check my own register",
"판정 기준": "How it judges",
"표본 채용": "sample posts",
"판정 신호": "signals",
"대장 항목": "register fields",
"전송": "sent",
"표본 채용 대장 판정 요약": "Sample recruitment verdict summary",
"표본 · 가상 채용 대장 12건": "Sample · 12 fictional posts",
"12건 · 24항목": "12 posts · 24 fields",
"지적 17건": "17 findings",
"채용 건별 판정 분포 — 정상 1 · 지적 11": "Verdict mix by post — 1 clear · 11 flagged",
"정상 1": "Clear 1",
"지적 11": "Flagged 11",
"채용": "Post",
"어긋난 자리": "Where it fails",
"행정 7급": "Administration, grade 7",
"공고 시기": "Notice timing",
"공고 18일 · 기준 20일": "18 days of notice · 20 required",
"법무 5급": "Legal, grade 5",
"면접위원": "Interview panel",
"위원 2명 · 기준 3명": "2 members · 3 required",
"시설 7급": "Facilities, grade 7",
"수수료": "Fee",
"5,000원 · 기준 7,000원": "5,000 KRW · 7,000 required",
"공고 미달 1": "1 short on notice",
"위원 미달 1": "1 short on panel",
"유예 초과 1": "1 deferral over two years",
"01 — 채용 대장": "01 — Recruitment register",
"채용 한 건에 한 줄이면 됩니다": "One line per post is enough",
"머리글 한 줄과 채용 한 건당 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 채용구분은 공개경쟁·경력경쟁·임기제 중 하나로 적으면 공고 기한을 그에 맞춰 셉니다. 날짜는 2026-09-01처럼 적고, 면접위원수와 외부위원수는 숫자로 적습니다. 응시수수료는 10000 또는 10,000원 어느 쪽이든 읽습니다. 판정 기준일은 2026-12-10이며, 채용 대장은 브라우저 안에서만 읽습니다.": "A header line and one line per post. Commas and tabs both work, and a table copied from a spreadsheet can be pasted in. Write the route as open competitive, career or fixed-term, and the notice deadline is counted to match. Dates read as 2026-09-01, and the panel and outside-member counts are numbers. The fee reads as 10000 or 10,000 KRW. The reference date is 2026-12-10, and the register is read only inside the browser.",
"공개채용 대장": "Open recruitment register",
"대장 파일 고르기": "Choose a register file",
"표본 — 공고와 절차가 어긋난 대장": "Sample — a register out of step on notice and procedure",
"표본 — 바로 선 대장": "Sample — a register in order",
"판정하기": "Judge",
"비우기": "Clear",
"머리글 예 — 공고일, 공고매체, 공고항목, 채용구분, 직급, 직무, 선발인원, 접수시작, 접수마감, 시험일, 1차발표, 면접일, 면접위원수, 외부위원수, 응시수수료, 응시인원, 최종합격인원, 합격발표일, 임용일, 임용유예, 유예종료일, 결격확인, 서약, 비고. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — notice date, media, notice items, route, grade, field, seats, apply opens, apply closes, exam, first pass, interview, panel, outside members, fee, applicants, selected, results, appointed, deferral, deferral end, eligibility check, oath, note. Slightly different names are recognised, and missing columns are skipped.",
"02 — 판정": "02 — Verdict",
"이 대장은 공고와 전형의 순서를 지켰는가": "Did this register keep the order of notice and stages",
"여덟 신호는 각각 다른 자리를 봅니다. 공고 시기는 공고일이 시험일 20일 전(경력경쟁은 접수 마감 10일 전)보다 앞섰는가, 공고 내용은 매체와 과목·배점·발표시기·접수기한을 적었는가, 응시자격·수수료는 결격 확인과 직급별 수수료가 맞는가, 접수·전형 순서는 접수·시험·발표·면접이 날짜 순서대로인가, 면접위원은 2명(5급은 3명) 이상이고 절반 이상이 외부인가, 선발·합격은 응시인원과 선발인원·합격인원이 맞물리는가, 임용·유예는 발표 뒤에 임용하고 유예 사유와 기간이 맞는가, 기록·서약은 시험위원 서약과 비고가 남았는가입니다. 각 신호는 그 신호에 걸린 채용 건의 비율만큼 점수를 잃습니다.": "Each of the eight signals looks at a different place. Notice timing asks whether the announcement came before the exam by 20 days (10 days before closing for career recruitment). Notice content asks whether the channel and the subjects, points, results timing and application window were written. Eligibility and fee ask whether the disqualification check and the grade fee are right. Sequence asks whether application, exam, results and interview run in date order. Interview panel asks for two members (three for grade 5) with at least half outside. Selection asks whether applicants, seats and selections agree. Appointment asks whether it followed the results and whether the deferral ground and period are right. Record and oath ask for the panel's declaration and a note. Each signal loses the share of posts that fail it.",
"대장 점수": "Register score",
"높음": "High",
"보통": "Medium",
"낮음": "Low",
"여덟 신호": "Eight signals",
"발견한 것": "What was found",
"심각도 필터": "Severity filter",
"전체": "All",
"03 — 직무별": "03 — By post",
"어느 공고부터 다시 볼까": "Which announcement to revisit first",
"막대 하나가 채용 한 건이고, 길이는 그 행에 공고·내용·자격·순서·위원·선발·임용·기록이 얼마나 붙었는지입니다. 그 아래 표는 채용구분마다 건수와 선발·응시·합격 인원, 공고 여유 일수의 최솟값을 모아 어느 갈래가 먼저 어긋났는지 보여 줍니다. 마지막 단계 판은 채용마다 공고·접수·필기·서류·면접·합격·임용·기록 여덟 단계를 놓고, 대장에 기록이 있는 단계를 채웁니다. 경력경쟁처럼 필기 없이 서류와 면접으로 가는 채용은 빈 단계를 결함으로 세지 않습니다.": "One bar is one post, and its length is how much of notice, content, eligibility, sequence, panel, selection, appointment and record is in place. The table below gathers posts, seats, applicants and selections by recruitment route with the shortest notice lead, showing which track slipped first. The stage board then lays out notice, application, written exam, screening, interview, selection, appointment and record for each post and fills the stages the register records. A career post that goes straight to documents and interview is not counted as missing the written stage.",
"채용 건별 완성도": "Completeness by post",
"90점 이상": "90 and above",
"75–90점": "75–90",
"75점 미만": "Below 75",
"채용 건": "posts",
"공고 미달": "short on notice",
"위원 미달": "short on panel",
"유예 초과": "deferrals over two years",
"채용구분별 요약": "Summary by recruitment route",
"채용구분": "Route",
"건수": "Posts",
"선발": "Seats",
"응시": "Applicants",
"합격": "Selected",
"최소 여유": "Min. lead",
"단계 판 — 공고에서 기록까지": "Stage board — notice to record",
"기록 있음": "Recorded",
"기록 없음": "Not recorded",
"어긋난 단계": "Out of step",
"직무·공고일·여유·판정": "Field, notice date, lead and verdict",
"문제 유형 필터": "Issue filter",
"공고": "Notice",
"공고 내용": "Notice content",
"자격·수수료": "Eligibility",
"순서": "Sequence",
"위원": "Panel",
"임용": "Appointment",
"기록": "Record",
"직무": "Field",
"공고일": "Notice date",
"공고 여유": "Notice lead",
"04 — 할 일": "04 — To do",
"이번 주에 볼 세 가지": "Three things to look at this week",
"점수를 가장 많이 잃은 신호부터 정합니다. 공고가 늦은 건은 시험일을 다시 잡거나 공고 기한을 지킨 새 일정으로 다시 공고하고, 그 사유를 남깁니다. 위원이 모자란 건은 다른 기관 공무원이나 민간인을 더 위촉해 절반 이상을 채우고, 수수료가 어긋난 건은 직급별 금액으로 정정합니다. 임용일이 발표보다 앞선 건은 발표와 임용의 순서를 다시 맞추고, 유예가 2년을 넘은 건은 사유와 명부 유효기간을 확인합니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 수가 어떻게 움직이는지 남기세요.": "Start from the signal that lost the most points. For a late announcement, move the exam or announce again with a schedule that keeps the deadline, and record why. For a short panel, appoint more members from another agency or the private sector to reach half, and correct a fee to the grade rate. For an appointment dated before the results, re-align the order; for a deferral beyond two years, check the ground and the list validity. After the fixes, enter the same register again and record how the score and the findings moved.",
"확인 목록": "Checklist",
"05 — 보고서": "05 — Report",
"숫자에 조건을 붙여": "Put conditions on the numbers",
"몇 건 가운데 몇 건인지, 어느 채용구분과 어떤 기간으로 보았는지를 함께 적습니다. 이 보고서는 누구를 뽑을지, 응시자 개인의 자격을 어떻게 볼지를 정하지 않고, 채용 절차를 마치기 전에 다시 볼 자리를 정리할 뿐입니다.": "State how many of how many, under which recruitment route and over what period. This report does not decide who is hired or how an applicant's eligibility should be judged; it only sets out where to look again before the recruitment is closed.",
"문장 복사": "Copy sentences",
"Markdown 저장": "Save Markdown",
"TXT 저장": "Save TXT",
"JSON 저장": "Save JSON",
"CSV 저장": "Save CSV",
"인쇄 · PDF": "Print · PDF",
"06 — 기준": "06 — Rules",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"시험일 20일 전, 접수 마감 10일 전": "Twenty days before the exam, ten before closing",
"「공무원임용시험령」 제47조제1항은 공개경쟁채용시험을 시험기일 20일 전까지 공고하도록, 제2항은 경력경쟁채용시험을 응시원서 접수 마감일 10일 전까지 공고하도록 정합니다. 시험 일정처럼 미리 알려야 할 사항은 90일 전까지, 공고를 바꿀 때는 시험기일 7일 전까지 다시 공고합니다. 이 도구는 채용구분에 따라 공고일에서 시험일(경력경쟁은 접수 마감일)까지의 날짜를 세어 기준에 못 미치는 줄을 짚습니다. 임기제공무원처럼 공고를 생략할 수 있는 경우는 이 신호에서 빼고 낮음으로만 남깁니다.": "Article 47(1) of the Public Officials Appointment Examination Decree requires open competitive recruitment to be announced by 20 days before the exam, and article 47(2) requires career recruitment by 10 days before applications close. Matters that must be known in advance, such as the exam schedule, are announced 90 days ahead, and a change is announced again by 7 days before the exam. This tool counts the days from the notice to the exam (to the closing date for career recruitment) and points to rows below the standard. Cases that may skip the notice, such as fixed-term posts, are left out of this signal and kept only as low.",
"위원은 2명 이상, 절반 이상은 외부": "Two members or more, half from outside",
"같은 영 제13조제1항은 면접시험·서류전형의 시험위원을 2명 이상(5급 이상 공무원 채용시험의 면접시험 위원은 3명 이상)으로 하되, 시험위원의 2분의 1 이상을 다른 행정기관 소속 공무원 또는 민간인으로 하도록 정합니다. 제35조제1항은 응시수수료를 5급 이상 1만원, 6·7급 7천원, 8·9급 5천원으로 정합니다. 이 도구는 위원 수와 외부위원 수를 견주어 절반에 못 미치는 줄, 직급과 수수료가 어긋난 줄을 행 번호로 짚습니다.": "Article 13(1) of the same decree sets the interview and screening panel at two or more members (three or more for the interview of grade 5 and above recruitment), with at least half of the members from another administrative agency or the private sector. Article 35(1) sets the application fee at 10,000 KRW for grade 5 and above, 7,000 for grades 6 and 7, and 5,000 for grades 8 and 9. This tool compares the panel and outside counts, and the grade and fee, row by row.",
"발표하고, 임용하고, 유예는 2년 안에": "Announce, appoint, and defer within two years",
"「국가공무원법」 제33조는 임용 결격사유를 정하고 제34조는 결격사유가 있는 사람의 임용을 금지합니다. 「공무원임용령」 제13조의2제1항은 병역복무·학업·6개월 이상 장기요양·임신·출산 그 밖의 부득이한 사유로 채용후보자 명부의 유효기간 범위에서 임용을 유예할 수 있도록 정하며, 그 유효기간은 2년입니다(병역복무 기간은 포함하지 않습니다). 이 도구는 결격 확인이 비어 있는 줄, 합격 발표보다 임용일이 앞선 줄, 유예 사유가 다섯 가지에 들지 않거나 유예 종료일이 2년을 넘는 줄을 짚습니다.": "Articles 33 and 34 of the State Public Officials Act set the grounds of disqualification and forbid appointing anyone who falls under them. Article 13-2(1) of the Public Officials Appointment Decree allows appointment to be deferred for military service, study, illness requiring six months or more of care, pregnancy or childbirth, and other unavoidable grounds, within the validity of the candidate list, which is two years (military service is not counted). This tool points to rows with no eligibility check, rows appointed before the results, and rows whose deferral ground is outside the five or whose end passes two years.",
"낮은 점수는 “이 대장으로는 채용 절차가 확인되지 않는다”는 뜻입니다. 누구를 뽑아야 하는지, 누가 더 나은 지원자인지, 응시자 개인의 자격이나 담당자의 책임에 대한 판단이 아니며, 채용의 효력을 정하지 않습니다. 기관이 정한 공고 기한·위원 구성·수수료·유예 기간이 있으면 그 값이 우선입니다. 이 페이지는 감사나 인사 처분이 아닙니다.": "A low score means “this register does not show the recruitment procedure.” It is not a judgement on who should be hired, which applicant is stronger, an applicant's eligibility or an officer's responsibility, and it does not decide the validity of a recruitment. Where an institution sets its own notice deadlines, panel composition, fees or deferral periods, those values prevail. This page is not an audit or a personnel action.",
"공개채용 대장의 공고 시기·공고 내용·응시자격·수수료·전형 순서·면접위원·선발·임용·기록을 여덟 신호와 견주어, 늦은 공고와 모자란 위원, 어긋난 날짜를 행 번호로 짚는 정적 페이지입니다. 채용 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that sets an open recruitment register against eight signals — notice timing, notice content, eligibility and fee, stage sequence, interview panel, selection, appointment and record — and points to late notices, short panels and dates out of line by row number. The register is never stored or sent.",
"바닥글 링크": "Footer links",
"GitHub 저장소": "GitHub repository",
"사용 안내": "How to use",
"MIT 라이선스": "MIT licence",
"만든 사람": "Made by",
"© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Changgi · MIT Licence · no personal data processed",
"버전": "Version",
"· 외부 CDN 0 · 정적 페이지": "· 0 external CDN · static page"
};
  var RULES = [];
  var TITLE_EN = "Hireline — a hire is remembered by its dates";
  var META_EN = {"og:locale": "en_US", "og:title": "A hire is remembered by its dates", "og:description": "Announce 20 days before the exam, a panel of two with half from outside, fees of 10,000, 7,000 and 5,000 KRW, results then appointment, and a two-year deferral. Eight signals on a recruitment register, never sent.", "twitter:title": "Hireline — a hire is remembered by its dates", "twitter:description": "Twenty days of notice, a panel of two with half outside, fees and appointment, deferral within two years. Eight signals on the register.", "og:image:alt": "Hireline screen — eight signals on an open recruitment register"};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
