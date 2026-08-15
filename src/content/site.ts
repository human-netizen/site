/**
 * ─────────────────────────────────────────────────────────────
 *  SITE CONTENT — single source of truth
 * ─────────────────────────────────────────────────────────────
 */

export interface Stat {
  value: string;
  suffix?: string;
  label: [string, string];
}

export interface Project {
  n: string;
  title: string;
  blurb: string;
  tags: string[];
  href?: string;
  img?: string;
  /**
   * object-position for the card art, which crops 16:10 with `cover`.
   * Portrait screenshots need 'top' — centred, a phone shot keeps only a
   * band from its middle and throws away the header that makes it readable.
   */
  imgPos?: string;
  /** Rendered as a status chip on the card. */
  status?: string;
}

export interface TimelineEntry {
  year: string;
  title: string;
  blurb: string;
  detail: string;
  meta: string;
}

export interface Placement {
  place: string;
  contest: string;
  year: string;
  team: string;
  href?: string;
}

// ── Identity ─────────────────────────────────────────────────

export const identity = {
  name: 'Niloy Das',
  wordmark: 'NILOY',
  role: 'Backend Engineer & Competitive Programmer',
  email: 'niloyokasd@gmail.com',
  location: 'Sylhet, Bangladesh',
  /** Top-left of hero */
  kicker: 'ICPC Asia Dhaka Regionalist, 2025.',
  /** Hero headline, one array entry per rendered line. */
  heading: ['1,648 Problems.', 'Then I Started', 'Building.'],
  /**
   * The one fragment of the headline that carries the accent. Cyan means
   * "Codeforces figure" everywhere on this site, and this is a Codeforces
   * figure — so it is the only word in the hero copy that gets colored.
   */
  headingAccent: '1,648',
  /** Top-right of hero */
  blurb:
    'Backend systems, built with the same discipline as a contest problem: get it correct, then get it fast.',
  /** Sidebar, under the wordmark */
  tagline: 'Eight years of competitive programming, now pointed at production systems.',
  credential: 'ICPC Asia Dhaka Regional · 2025',
};

export const socials = [
  { label: 'GitHub', href: 'https://github.com/human-netizen', short: 'GH' },
  { label: 'Codeforces', href: 'https://codeforces.com/profile/dragoonSlayer', short: 'CF' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/niloy-kdas', short: 'IN' },
];

export const nav = [
  { label: 'Home', href: '#top' },
  { label: 'Record', href: '#record' },
  { label: 'Work', href: '#work' },
  { label: 'Journey', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

// ── Verified stats ───────────────────────────────────────────

export const stats: Stat[] = [
  { value: '1648', label: ['Problems', 'solved'] },
  { value: '292', label: ['Rated', 'contests'] },
];

/** Codeforces figures, verified against the public API 2026-08-12. */
export const cf = {
  handle: 'dragoonSlayer',
  rating: 1428,
  rank: 'Specialist',
  maxRating: 1735,
  maxRank: 'Expert',
  solved: 1648,
  contests: 292,
  submissions: 4122,
  hardest: 2700,
  since: '2018',
  /** Rated contests per year — drives the bar chart in the record section. */
  perYear: [
    { year: '2018', n: 19 },
    { year: '2019', n: 9 },
    { year: '2020', n: 8 },
    { year: '2021', n: 14 },
    { year: '2022', n: 60 },
    { year: '2023', n: 60 },
    { year: '2024', n: 64 },
    { year: '2025', n: 46 },
    { year: '2026', n: 12 },
  ],
};

export const placements: Placement[] = [
  {
    place: '3rd',
    contest: 'Khulna Regional Inter University PC',
    year: '2024',
    team: 'Bruteforce_Knights',
    href: 'https://toph.co/c/khulna-regional-inter-university-kriupc/standings',
  },
  {
    place: '12th',
    contest: 'Inter University PC — BUET CSE Fest',
    year: '2024',
    team: 'Bruteforce_Knights',
    href: 'https://toph.co/c/inter-university-buet-cse-fest-2024/standings',
  },
  {
    place: '14th',
    contest: 'Uttara University Inter-University PC',
    year: '2025',
    team: 'kuet_evangelion',
    href: 'https://toph.co/c/uttara-university-inter-university-2025/standings',
  },
  {
    place: '17th',
    contest: 'MIAKI presents KUET IUPC Onsite',
    year: '2025',
    team: 'Bruteforce_Knights',
    href: 'https://bapsoj.org/contests/miaki-presents-kuet-iupc-onsite-2025/standings',
  },
  {
    place: '23rd',
    contest: 'SEC Inter University Junior PC',
    year: '2022',
    team: 'KUET_upperMoon',
    href: 'https://toph.co/c/sec-inter-university-junior-2022/standings',
  },
  {
    place: '66th',
    contest: 'ICPC Asia Dhaka Regional — Onsite',
    year: '2025',
    team: 'kuet_evangelion',
    href: 'https://bapsoj.org/contests/icpc-dhaka-onsite-2025/standings',
  },
];

// ── Work rail ────────────────────────────────────────────────

export const projects: Project[] = [
  {
    n: '01',
    title: 'StudyLoop',
    blurb:
      'A study assistant that reads your actual lecture notes — hybrid retrieval over pgvector, answers cited to the page, and it says "I don\'t know" when the answer isn\'t there.',
    tags: ['Spring Boot', 'React', 'pgvector'],
    href: 'https://github.com/human-netizen/STUDYLOOP',
    img: '/img/studyloop.webp',
    status: 'In progress',
  },
  {
    n: '02',
    title: 'CodeChamp',
    blurb:
      'A platform where programmers challenge each other head-to-head — with a working online judge that compiles and grades C++ submissions.',
    tags: ['Laravel', 'MySQL', 'Online Judge'],
    href: 'https://github.com/human-netizen/laravel-project',
    img: '/img/codechamp.webp',
  },
  {
    n: '03',
    title: 'HexaCraft',
    blurb:
      'A voxel sandbox written from scratch in C++ and OpenGL — chunked world rendering, inventory, crafting recipes and a full tool set.',
    tags: ['C++', 'OpenGL', 'GLSL'],
    href: 'https://github.com/human-netizen/hexacraft',
    img: '/img/hexacraft.webp',
  },
  {
    n: '04',
    title: 'GymRunner',
    blurb: 'A Flutter fitness application, built for iOS, Android and desktop targets.',
    tags: ['Flutter', 'Dart'],
    href: 'https://github.com/human-netizen/gymrunner',
    img: '/img/gymrunner.webp',
    imgPos: 'top',
  },
  {
    n: '05',
    title: 'CGum',
    blurb:
      'An Android app pairing programming learners with mentors — real-time chat, community feed, Firebase throughout.',
    tags: ['Android', 'Firebase', 'Java'],
    href: 'https://github.com/Faysal-star/CGum',
    img: '/img/work-05.svg',
  },
  {
    n: '06',
    title: 'CF Problem Navigator',
    blurb:
      "A desktop tool for structured Codeforces practice — filter by rating, annotate, track what you've beaten.",
    tags: ['JavaFX', 'Maven', 'REST'],
    href: 'https://github.com/human-netizen/CFHELPER',
    img: '/img/work-06.svg',
  },
];

// ── Timeline ─────────────────────────────────────────────────

export const timeline: TimelineEntry[] = [
  {
    year: '2018',
    title: 'The first contest',
    blurb: 'Rated 1386 first time out, then 19 more before the year ended.',
    detail:
      'February 24, 2018. I had no idea what I was doing and it still went better than expected — 1386 on debut. Nineteen more contests followed before December. Eight years later I have not stopped.',
    meta: 'Codeforces · debut',
  },
  {
    year: '2020',
    title: 'Finished at Notre Dame',
    blurb: 'HSC done, Math Club behind me, KUET ahead.',
    detail:
      'Two years at Notre Dame College and an active membership in the Math Club. It was the first place that made the jump from "problems as homework" to "problems as the point" feel natural.',
    meta: 'Notre Dame College',
  },
  {
    year: '2022',
    title: 'KUET, and the grind',
    blurb: 'From 14 contests a year to 60. First IUPC: 23rd at SEC Junior.',
    detail:
      'Started Computer Science at KUET in March and the contest count more than quadrupled — 60 rated rounds that year, and the same again in 2023. My first inter-university contest ended 23rd with KUET_upperMoon.',
    meta: 'KUET · CSE',
  },
  {
    year: '2024',
    title: 'Peak year',
    blurb: '3rd at KRIUPC. Peaked at Expert. Built CGum and CodeChamp.',
    detail:
      'Third place at the Khulna Regional IUPC and twelfth at BUET CSE Fest, both with Bruteforce_Knights. Peaked at Expert (1735) in October after 64 rated rounds. It was also the year I stopped only solving problems and started shipping things — CGum on Android, CodeChamp on Laravel with its own online judge.',
    meta: 'Bruteforce_Knights',
  },
  {
    year: '2025',
    title: 'Dhaka Regionals',
    blurb: '66th at ICPC Asia Dhaka Regional. Took over as Club President.',
    detail:
      'Onsite at the ICPC Asia Dhaka Regional with kuet_evangelion, finishing 66th. In September I became Club President at SGIPC — running the training sessions and practice contests I had spent years competing in.',
    meta: 'kuet_evangelion · ICPC',
  },
  {
    year: '2026',
    title: 'Graduated, kept building',
    blurb: 'Left KUET in June. Shipped HexaCraft, started StudyLoop.',
    detail:
      'Graduated in June with 1,648 problems and 292 rated contests behind me. Built HexaCraft, a voxel engine in C++ and OpenGL, then started StudyLoop — the most ambitious thing I have attempted, and the one still in progress.',
    meta: 'KUET · B.Sc. CSE',
  },
];

export const skills = [
  { group: 'Languages', items: ['C++', 'Java', 'TypeScript', 'Python', 'C#', 'PHP', 'Dart', 'SQL'] },
  { group: 'Backend', items: ['Spring Boot 4', 'ASP.NET Core 8', 'Laravel 9', 'JPA / Hibernate', 'REST APIs'] },
  { group: 'Frontend', items: ['React 19', 'Tailwind 4', 'Vite', 'Bootstrap', 'Razor Views'] },
  { group: 'Mobile & Desktop', items: ['Flutter', 'Android (Java)', 'JavaFX 21'] },
  { group: 'Graphics', items: ['OpenGL', 'GLSL', 'Real-time rendering'] },
  { group: 'AI & Data', items: ['Spring AI', 'pgvector / HNSW', 'RAG', 'Hybrid retrieval'] },
  { group: 'Databases', items: ['PostgreSQL', 'MySQL', 'SQL Server', 'Firebase'] },
  { group: 'Infra', items: ['Docker', 'GitHub Actions', 'Flyway', 'Maven', 'Git'] },
];

export const meta = {
  title: 'Niloy Das — Backend Engineer & Competitive Programmer',
  description:
    'ICPC Asia Dhaka Regionalist. 1,648 problems, 292 rated contests, eight years on Codeforces — now building backend systems.',
  url: 'https://niloydas.dev',
};
