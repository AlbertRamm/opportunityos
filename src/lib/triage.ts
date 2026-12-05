// Deterministic page triage for discovery and re-verification. Pure and offline: it reads snapshot text only, never
// student data, and every value it proposes carries a quote taken verbatim from the page so the publication gate
// (checkEvidence) can confirm it. It proposes; a person decides. Measured against 40 labeled pages
// (see docs/DATA_ENTRY.md "Triage") it was preferred over model extraction for cost, speed and zero invented quotes.

const MONTHS = "January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept|Sep|Oct|Nov|Dec";
const MONTH_NUM: Record<string, number> = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
const DATE_SRC = `\\b(${MONTHS})\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:,?\\s*(\\d{4}))?`;
const DATE = new RegExp(DATE_SRC, "gi");
const NUMERIC_DATE = /\b(\d{1,2})\/(\d{1,2})\/(20\d{2})\b/g;
// "Sept. 15 – Nov. 30, 2026", "January 5 through February 1, 2027"
const RANGE = new RegExp(`${DATE_SRC}\\s*(?:-|–|—|to|through|until)\\s*(?:(${MONTHS})\\.?\\s+)?(\\d{1,2})(?:st|nd|rd|th)?,?\\s*(\\d{4})?`, "gi");

const DEADLINE_CUE = /(deadline|due\b|closes?\b|closed\b|closing|must be (submitted|received)|submit(ted)? (by|no later)|no later than|last day|postmarked|(open|accepted|available|accepting applications) (through|until)|turned in by|window|apply by|until\b|ends?\b)/i;
const APPLICATION_WORD = /(application|apply|applicant|submission|submit|register|registration|nominat)/i;
const NOT_APPLICATION_DATE = /(classes (end|begin|start)|deposit|payment|tuition due|letters?|reference|recommendation|notif|decision|interview|orientation|program (runs|begins|starts|dates)|session|ceremony|webinar|info(rmation)? session|event|results announced|award(s|ees)? (announced|notified))/i;
const ROLLING = /(rolling (basis|admissions?|applications?)|accepted (on a rolling basis|year[- ]round|at any time|on an ongoing basis)|year[- ]round (applications?|enrollment|volunteer)|on an ongoing basis|apply (at )?any ?time|applications? (are )?(always )?accepted (continuously|throughout the year))/i;
const CLOSED = /(applications? (are|is) (now )?closed|no longer accepting|application (period )?(has )?closed|registration (is )?(now )?closed|applications? (has|have) closed|closed for the \d{4})/i;
const NOT_POSTED = /(coming soon|will (open|be available|be posted) (soon|in|later)|dates? (are )?(TBA|TBD|to be announced|to be determined)|check back (soon|later)|stay tuned|not (currently )?accepting applications)/i;
const INTAKE_UNAVAILABLE = /\b(?:(?:application|registration) (?:portal|page|system|form)|online (?:application|registration)) (?:is |are )?(?:currently )?(?:under(?:going)? maintenance|temporarily unavailable)\b/i;
const COLLEGE = /(undergraduate|full-time college student|rising college (freshm[ae]n|sophomores?|juniors?|seniors?)|college (freshm[ae]n|sophomores?|juniors?|seniors?|students?)|currently enrolled (in|at) (an? )?(accredited )?(college|university)|graduate students?)/i;
const HIGH_SCHOOL = /(high school|grades? (9|10|11|12)\b|\b(9|10|11|12)(th)? grade|secondary school|rising (sophomores|juniors|seniors))/i;

export type TriageStatus = "open" | "upcoming" | "rolling" | "closed" | "not_posted" | "not_high_school" | "ambiguous" | "unknown";

export interface TriageResult {
  status: TriageStatus;
  /** Why the status was chosen: a verbatim line from the page (or null when nothing matched). */
  statusQuote: string | null;
  deadline: string | null;
  deadlineQuote: string | null;
  openDate: string | null;
  rollingQuote: string | null;
  intakeWarningQuote: string | null;
  minGrade: number | null;
  maxGrade: number | null;
  gradeQuote: string | null;
  /** Things a reviewer must resolve before publishing. */
  flags: string[];
}

const iso = (y: number, m: number, d: number) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const month = (name: string) => MONTH_NUM[name.slice(0, 3).toLowerCase()];
const validDay = (y: number, m: number, d: number) => m >= 1 && m <= 12 && d >= 1 && new Date(Date.UTC(y, m - 1, d)).getUTCDate() === d;
/** No year on the page: the next occurrence on or after asOf. */
const yearFor = (asOf: string, m: number, d: number) => (iso(+asOf.slice(0, 4), m, d) >= asOf ? +asOf.slice(0, 4) : +asOf.slice(0, 4) + 1);

export function splitLines(text: string): string[] {
  return text.split(/\n|(?<=[.!?])\s+(?=[A-Z])/).map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean);
}

interface Candidate { date: string; open: string | null; quote: string; score: number; explicitYear: boolean }

function datesIn(line: string, asOf: string): { date: string; open: string | null; explicitYear: boolean; label: string }[] {
  const out: { date: string; open: string | null; explicitYear: boolean; label: string }[] = [];
  const covered: [number, number][] = [];
  for (const m of line.matchAll(RANGE)) {
    const m1 = month(m[1]), m2 = m[4] ? month(m[4]) : m1;
    const endYear = m[6] ? +m[6] : m[3] ? +m[3] : yearFor(asOf, m2, +m[5]);
    const startYear = m[3] ? +m[3] : m1 > m2 ? endYear - 1 : endYear;
    if (!validDay(endYear, m2, +m[5]) || !validDay(startYear, m1, +m[2])) continue;
    out.push({ date: iso(endYear, m2, +m[5]), open: iso(startYear, m1, +m[2]), explicitYear: !!(m[6] || m[3]), label: m[0] });
    covered.push([m.index!, m.index! + m[0].length]);
  }
  for (const m of line.matchAll(DATE)) {
    if (covered.some(([a, b]) => m.index! >= a && m.index! < b)) continue;
    const mo = month(m[1]), d = +m[2], y = m[3] ? +m[3] : yearFor(asOf, mo, d);
    if (validDay(y, mo, d)) out.push({ date: iso(y, mo, d), open: null, explicitYear: !!m[3], label: m[0] });
  }
  for (const m of line.matchAll(NUMERIC_DATE)) {
    if (validDay(+m[3], +m[1], +m[2])) out.push({ date: iso(+m[3], +m[1], +m[2]), open: null, explicitYear: true, label: m[0] });
  }
  return out;
}

function gradesIn(lines: string[]): Pick<TriageResult, "minGrade" | "maxGrade" | "gradeQuote"> {
  const word: Record<string, number> = { fr: 9, so: 10, ju: 11, se: 12 };
  for (const line of lines) {
    if (COLLEGE.test(line) && !HIGH_SCHOOL.test(line)) continue;
    let m = line.match(/\bgrades?\s+(\d{1,2})(?:th)?\s*(?:-|–|—|to|through|and)\s*(\d{1,2})(?:th)?\b/i);
    if (m && +m[1] >= 6 && +m[2] <= 12 && +m[1] <= +m[2]) return { minGrade: +m[1], maxGrade: +m[2], gradeQuote: line };
    m = line.match(/\b(\d{1,2})(?:th)?\s*(?:-|–|—|to|through)\s*(\d{1,2})(?:th)?\s+grad(e|ers)\b/i);
    if (m && +m[1] >= 6 && +m[2] <= 12 && +m[1] <= +m[2]) return { minGrade: +m[1], maxGrade: +m[2], gradeQuote: line };
    m = line.match(/\b(?:rising\s+|current\s+)?(freshm[ae]n|sophomores?|juniors?|seniors?)\b(?:,?\s+(?:and|or)\s+(?:rising\s+)?(freshm[ae]n|sophomores?|juniors?|seniors?))?/i);
    if (m && /high school/i.test(line) && !COLLEGE.test(line)) {
      const a = word[m[1].slice(0, 2).toLowerCase()], b = m[2] ? word[m[2].slice(0, 2).toLowerCase()] : a;
      return { minGrade: Math.min(a, b), maxGrade: Math.max(a, b), gradeQuote: line };
    }
  }
  return { minGrade: null, maxGrade: null, gradeQuote: null };
}

/** Two different values for the same rule in one line usually means a flattened table (e.g. two program columns). */
function conflictingRules(lines: string[]): string | null {
  for (const line of lines) {
    const ages = [...line.matchAll(/\b(?:at least |must be )?(\d{2}) (?:years old|years of age|or older)\b/gi)].map((m) => m[1]);
    if (new Set(ages).size > 1) return line;
    const gpas = [...line.matchAll(/\bGPA (?:of )?(\d\.\d{1,2})|(\d\.\d{1,2}) (?:cumulative )?GPA|(\d\.\d{1,2}) on a 4\.0/gi)].map((m) => m[1] ?? m[2] ?? m[3]);
    if (new Set(gpas).size > 1) return line;
  }
  return null;
}

export function triagePage(text: string, asOf: string): TriageResult {
  const lines = splitLines(text);
  const candidates: Candidate[] = [];
  const openings: string[] = [];
  lines.forEach((line, i) => {
    const cue = DEADLINE_CUE.test(line);
    // A heading such as "Application Deadline" followed by the date on its own line.
    const fromHeading = !cue && i > 0 && DEADLINE_CUE.test(lines[i - 1]) && lines[i - 1].length < 80 && datesIn(lines[i - 1], asOf).length === 0;
    // A timeline that prints the date first: "JUN 7, 2027" then "Applications close".
    const fromLabel = !cue && !fromHeading && i + 1 < lines.length && line.length < 40 && /^(applications?|registration|submissions?) (close|closes|due|deadline)/i.test(lines[i + 1]);
    if (!cue && !fromHeading && !fromLabel) return;
    // Payment, class, letter and notification dates are never the application deadline unless the line says so.
    if (NOT_APPLICATION_DATE.test(line) && !APPLICATION_WORD.test(line)) return;
    const context = fromHeading ? `${lines[i - 1]} ${line}` : fromLabel ? `${line} ${lines[i + 1]}` : line;
    const opensHeading = fromHeading && /open/i.test(lines[i - 1]) && !/(close|deadline|due)/i.test(lines[i - 1]);
    for (const d of datesIn(line, asOf)) {
      // "opens on October 15" names the start of the window, not its end
      const before = line.slice(0, Math.max(0, line.indexOf(d.label))).slice(-30);
      if (opensHeading || /\bopens?( on)?\s*$/i.test(before)) {
        openings.push(d.date);
        continue;
      }
      const after = /(until|through|by|deadline( is)?|due( on)?|closes?( on)?)\s*$/i.test(before) ? 1 : 0;
      const score = after + (APPLICATION_WORD.test(context) ? 2 : 0) + (d.explicitYear ? 1 : 0) + (/deadline/i.test(context) ? 1 : 0) - (NOT_APPLICATION_DATE.test(line) ? 3 : 0);
      candidates.push({ date: d.date, open: d.open, quote: line, score, explicitYear: d.explicitYear });
    }
  });
  const usable = candidates.filter((c) => c.score > -2);
  const future = usable.filter((c) => c.date >= asOf).sort((a, b) => b.score - a.score || a.date.localeCompare(b.date));
  const past = usable.filter((c) => c.date < asOf).sort((a, b) => b.score - a.score || b.date.localeCompare(a.date));

  const closedLine = lines.find((l) => CLOSED.test(l)) ?? null;
  const notPostedLine = lines.find((l) => NOT_POSTED.test(l)) ?? null;
  const rollingLine = lines.find((l) => ROLLING.test(l)) ?? null;
  const intakeWarningQuote = lines.find((l) => INTAKE_UNAVAILABLE.test(l)) ?? null;
  // Only requirement-style sentences count ("Be a full-time college student…"); menus and FAQs often mention both.
  const REQUIRES = /((must|should|will) be|be an? |applicants? (must|should)|eligib|open to|for (current|rising))/i;
  const collegeLine = lines.find((l) => REQUIRES.test(l) && COLLEGE.test(l) && !HIGH_SCHOOL.test(l)) ?? null;
  // "Have achieved your high school diploma" describes a graduate, not a current high-school student.
  const mentionsHighSchool = lines.some((l) => REQUIRES.test(l) && HIGH_SCHOOL.test(l) && !/(diploma|graduat|college)/i.test(l));
  const conflict = conflictingRules(lines);
  const flags: string[] = [];
  const best = future[0] ?? null;
  // A "closed" line that names an earlier year is usually stale page furniture ("Summer 2024 applications are closed").
  const closedYear = closedLine?.match(/\b(20\d{2})\b/g)?.map(Number);
  const staleClosed = !!(closedLine && best && closedYear && Math.max(...closedYear) < +asOf.slice(0, 4));
  if (staleClosed) flags.push("stale_closed_notice");
  if (best && !best.explicitYear) flags.push("deadline_year_inferred");
  if (conflict) flags.push("conflicting_requirements");
  if (rollingLine && best) flags.push("rolling_and_dated");
  if (intakeWarningQuote) flags.push("intake_needs_review");

  const grades = gradesIn(lines);
  const base = { deadline: null as string | null, deadlineQuote: null as string | null, openDate: null as string | null, rollingQuote: rollingLine, intakeWarningQuote, ...grades, flags };
  const nextOpening = openings.filter((d) => d > asOf && (!best || d <= best.date)).sort()[0] ?? null;
  const pick = (c: Candidate | null) => ({ deadline: c?.date ?? null, deadlineQuote: c?.quote ?? null, openDate: c?.open ?? (c === best ? nextOpening : null) });

  if (collegeLine && !mentionsHighSchool) return { ...base, ...pick(best), status: "not_high_school", statusQuote: collegeLine };
  if (closedLine && !staleClosed && best) flags.push("closed_notice_with_future_date");
  if (closedLine && !staleClosed) return { ...base, ...pick(past[0] ?? null), status: "closed", statusQuote: closedLine };
  if (best) {
    const r = { ...base, ...pick(best) };
    if (conflict) return { ...r, status: "ambiguous", statusQuote: conflict };
    const opensLater = (r.openDate && r.openDate > asOf) || (notPostedLine && /open/i.test(notPostedLine));
    return { ...r, status: opensLater ? "upcoming" : "open", statusQuote: opensLater ? notPostedLine ?? best.quote : best.quote };
  }
  if (rollingLine) return { ...base, status: conflict ? "ambiguous" : "rolling", statusQuote: conflict ?? rollingLine };
  if (past[0]) return { ...base, ...pick(past[0]), status: "closed", statusQuote: past[0].quote };
  if (notPostedLine) return { ...base, status: "not_posted", statusQuote: notPostedLine };
  return { ...base, status: "unknown", statusQuote: null };
}

/** A lead worth a person's time: something a student could apply to now or soon. */
export function isActionableLead(r: TriageResult): boolean {
  return !r.intakeWarningQuote && (r.status === "open" || r.status === "upcoming" || r.status === "rolling");
}
