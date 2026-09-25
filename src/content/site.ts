// Page content that isn't a project. Projects live in src/content/projects/,
// and Codeforces figures come from src/data/codeforces.json (npm run cf:refresh).
import cfData from '../data/codeforces.json';

export const cf = cfData;

export const identity = {
  name: 'Niloy Das',
  role: 'Backend software engineer',
  stack: 'Java · Spring Boot · PostgreSQL',
  email: 'niloyokasd@gmail.com',
  location: 'Sylhet, Bangladesh',
  timezone: 'UTC+6',
  resume: '/niloy-das-resume.pdf',
  availability: 'I’m looking for a backend software engineering role and can start immediately.',
};

export const socials = [
  { label: 'GitHub', href: 'https://github.com/human-netizen' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/niloy-kdas' },
  { label: 'Codeforces', href: `https://codeforces.com/profile/${cf.handle}` },
];

export const nav = [
  { label: 'Work', href: '/#work' },
  { label: 'Contests', href: '/#contests' },
  { label: 'About', href: '/#about' },
  { label: 'Contact', href: '/#contact' },
];

export interface Placement {
  place: number;
  teams: number;
  contest: string;
  year: number;
  team: string;
  standings: string;
}

// Team counts are the rows on each linked standings page, checked 2026-09-25.
// Sorted newest year first, then by place.
export const placements: Placement[] = [
  {
    place: 14,
    teams: 123,
    contest: 'Uttara University Inter-University Programming Contest',
    year: 2025,
    team: 'KUET_Evangelion',
    standings: 'https://toph.co/c/uttara-university-inter-university-2025/standings',
  },
  {
    place: 17,
    teams: 157,
    contest: 'KUET IUPC, onsite',
    year: 2025,
    team: 'Bruteforce_Knights',
    standings: 'https://bapsoj.org/contests/miaki-presents-kuet-iupc-onsite-2025/standings',
  },
  {
    place: 66,
    teams: 313,
    contest: 'ICPC Asia Dhaka Regional, onsite',
    year: 2025,
    team: 'kuet_evangelion',
    standings: 'https://bapsoj.org/contests/icpc-dhaka-onsite-2025/standings',
  },
  {
    place: 12,
    teams: 114,
    contest: 'BUET CSE Fest Inter-University Programming Contest',
    year: 2024,
    team: 'Bruteforce_Knights',
    standings: 'https://toph.co/c/inter-university-buet-cse-fest-2024/standings',
  },
  {
    place: 13,
    teams: 47,
    contest: 'Khulna Regional Inter-University Programming Contest',
    year: 2024,
    team: 'Bruteforce_Knights',
    standings: 'https://toph.co/c/khulna-regional-inter-university-kriupc/standings',
  },
  {
    place: 23,
    teams: 82,
    contest: 'SEC Inter-University Junior Programming Contest',
    year: 2022,
    team: 'KUET_upperMoon',
    standings: 'https://toph.co/c/sec-inter-university-junior-2022/standings',
  },
];

export const education = [
  {
    school: 'Khulna University of Engineering & Technology (KUET)',
    degree: 'B.Sc. in Computer Science and Engineering',
    period: 'Mar 2022 – Jun 2026',
  },
];

export const leadership = [
  {
    role: 'President, SGIPC',
    org: 'KUET’s competitive programming club',
    period: 'Sep 2025 – Jun 2026',
    points: [
      'Ran weekly training sessions and practice contests for club members.',
      'Coordinated team registrations and logistics for national inter-university contests.',
    ],
  },
];

export const background = [
  { year: '2018', text: `First rated Codeforces contest on 24 February, then 18 more that year.` },
  { year: '2020', text: 'Finished HSC at Notre Dame College, Dhaka.' },
  { year: '2022', text: 'Started CSE at KUET. 60 rated contests that year, and a first inter-university contest.' },
  { year: '2024', text: 'Reached Expert on Codeforces (1735). Built CodeChamp, and CGum with two teammates.' },
  { year: '2025', text: 'Competed onsite at the ICPC Asia Dhaka Regional. Became president of SGIPC.' },
  { year: '2026', text: 'Graduated from KUET in June. Built HexaCraft and StudyLoop.' },
];

// Mirrors the skills section of the résumé.
export const skills = [
  { group: 'Languages', items: ['Java', 'C++', 'Python', 'Dart', 'SQL', 'TypeScript'] },
  {
    group: 'Frameworks',
    items: ['Spring Boot', 'Spring Security', 'Spring Data JPA', 'Flutter', 'React', 'Laravel', 'ASP.NET Core'],
  },
  { group: 'Databases', items: ['PostgreSQL', 'Oracle', 'SQL Server', 'SQLite'] },
  { group: 'Tools', items: ['Git', 'Docker', 'GitHub Actions', 'Supabase', 'Firebase', 'Maven', 'Linux'] },
];

export const meta = {
  title: 'Niloy Das · Backend Software Engineer',
  description:
    'Niloy Das, backend software engineer working in Java, Spring Boot and PostgreSQL. ICPC Asia Dhaka Regional 2025 onsite, Codeforces max rating 1735. Projects, contest record and résumé.',
};

const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const parts = (iso: string) => iso.split('-').map(Number);

/** "2026-09-25" -> "25 Sep 2026" */
export const formatDate = (iso: string) => {
  const [y, m, d] = parts(iso);
  return `${d} ${months[m - 1].slice(0, 3)} ${y}`;
};

/** "2018-02-24" -> "February 2018" */
export const formatMonth = (iso: string) => {
  const [y, m] = parts(iso);
  return `${months[m - 1]} ${y}`;
};

export const ordinal = (n: number) => {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

export const rankName = (rank: string) => rank.replace(/\b\w/g, (c) => c.toUpperCase());
