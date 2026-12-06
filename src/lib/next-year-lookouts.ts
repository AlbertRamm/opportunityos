// Include only programs with documented recurrence or a sponsor-announced future cycle.
type Lookout = {
  title: string;
  organization: string;
  description: string;
  timing: string;
  timingLabel: "Usual application window" | "Previous cycle" | "Announced cycle";
  preparation: string;
  officialUrl: string;
};

export const nextYearLookouts: readonly Lookout[] = [
  {
    title: "Science and Engineering Apprenticeship Program (SEAP)",
    organization: "U.S. Navy · STEM internship",
    description: "High school students spend eight summer weeks working with scientists and engineers at participating Navy labs.",
    timingLabel: "Usual application window",
    timing: "September 15–November 30 for the following summer. Confirm dates for the next cycle with the Navy.",
    preparation: "Identify labs you could commute to, check each lab’s eligibility rules, and line up teacher recommendations.",
    officialUrl: "https://www.navalsteminterns.us/internships/seap/faqs/",
  },
  {
    title: "Congressional App Challenge",
    organization: "U.S. House of Representatives · Coding competition",
    description: "Middle and high school students build an app and compete through a participating congressional district.",
    timingLabel: "Previous cycle",
    timing: "The 2026 competition closed October 26. Check for the next schedule and your district’s participation.",
    preparation: "Choose a problem to solve and build a small prototype you can demonstrate.",
    officialUrl: "https://www.congressionalappchallenge.us/students/rules/",
  },
  {
    title: "ASPIRE High School Internship",
    organization: "Johns Hopkins Applied Physics Laboratory · STEM internship",
    description: "High school juniors and seniors explore STEM careers through mentored projects at APL in Maryland.",
    timingLabel: "Announced cycle",
    timing: "The published 2027 summer application window is January 1–February 15. APL runs one application cycle per year.",
    preparation: "Review the eligibility and on-site requirements and check whether you can commit to the summer schedule.",
    officialUrl: "https://www.jhuapl.edu/education/stem-outreach/aspire/internship-timeline",
  },
  {
    title: "YoungArts National Arts Competition",
    organization: "YoungArts · Arts competition",
    description: "Young visual, literary, and performing artists submit work in their discipline for national recognition.",
    timingLabel: "Announced cycle",
    timing: "The organizer says the 2028 award application opens in summer 2027.",
    preparation: "Review your discipline’s requirements and start assembling work samples or audition material.",
    officialUrl: "https://youngarts.org/apply/",
  },
];
