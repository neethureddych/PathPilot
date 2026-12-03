export const OPPORTUNITY_CATEGORIES = [
  { id: 'all', label: 'All Categories' },
  { id: 'hackathon', label: 'Hackathons' },
  { id: 'internship', label: 'Internships' },
  { id: 'scholarship', label: 'Scholarships' },
  { id: 'competition', label: 'Coding Competitions' },
];

/**
 * Every opportunity explicitly declares whether it is a Verified Official Portal
 * or a Sample / Demo Opportunity. Deadlines are never fabricated.
 */
export const OPPORTUNITIES = [
  {
    id: 'opp-gsoc',
    title: 'Google Summer of Code (GSoC)',
    organizer: 'Google Open Source',
    category: 'internship',
    isVerifiedPortal: true,
    verificationLabel: 'Verified Official Portal',
    verificationNote:
      'Links directly to the official Google Summer of Code portal. Check the portal for exact annual application windows.',
    timeline: 'Annual cycle — check official portal for active dates',
    mode: 'Remote / Global',
    tags: ['Open Source', 'Python', 'JavaScript', 'AI/ML', 'Systems'],
    description:
      'Global program introducing university students and open-source newcomers to real-world mentoring organizations and production codebases.',
    eligibility: 'Students & eligible open-source newcomers (18+)',
    url: 'https://summerofcode.withgoogle.com/',
    prepTip: 'Pick 2–3 past mentoring orgs, read their contributor docs, and ship 2 small pull requests before proposals open.',
  },
  {
    id: 'opp-mlh',
    title: 'Major League Hacking (MLH) Official Hackathons',
    organizer: 'Major League Hacking',
    category: 'hackathon',
    isVerifiedPortal: true,
    verificationLabel: 'Verified Official Portal',
    verificationNote:
      'Links to the official MLH hackathon directory. Individual event dates are maintained by MLH.',
    timeline: 'Year-round seasons — view live schedule on portal',
    mode: 'In-Person & Digital',
    tags: ['Full-Stack', 'AI Agents', 'Hardware', 'Student Hackathons'],
    description:
      'Official student hackathon league featuring weekend build sprints, sponsor API prizes, and mentorship.',
    eligibility: 'High school & university students',
    url: 'https://mlh.io/',
    prepTip: 'Prepare a reusable auth + Gemini API starter template so your team can ship a working demo within 24 hours.',
  },
  {
    id: 'opp-devpost',
    title: 'Devpost Global Hackathons Directory',
    organizer: 'Devpost',
    category: 'hackathon',
    isVerifiedPortal: true,
    verificationLabel: 'Verified Official Portal',
    verificationNote:
      'Links to the official Devpost hackathon discovery page. Always verify individual sponsor rules and dates on Devpost.',
    timeline: 'Rolling listings — check portal for active sprints',
    mode: 'Online & Hybrid',
    tags: ['Gemini API', 'Cloud', 'Web3', 'Developer Tools'],
    description:
      'Discover global developer hackathons hosted by Google, cloud providers, and developer ecosystems.',
    eligibility: 'Varies by hackathon (open & student tracks)',
    url: 'https://devpost.com/hackathons',
    prepTip: 'Filter by "Online" and "Open" tracks and focus on building a crisp 2-minute product demo video.',
  },
  {
    id: 'opp-google-scholarships',
    title: 'Build Your Future with Google — Scholarships',
    organizer: 'Google',
    category: 'scholarship',
    isVerifiedPortal: true,
    verificationLabel: 'Verified Official Portal',
    verificationNote:
      'Links to Google’s official scholarships portal. Check regional eligibility and open cycles directly on the portal.',
    timeline: 'Regional annual cycles — verify on official portal',
    mode: 'Global / Regional Programs',
    tags: ['Computer Science', 'Leadership', 'Undergraduate', 'Graduate'],
    description:
      'Official portal for Generation Google Scholarship and related academic awards supporting aspiring technologists.',
    eligibility: 'Computer Science & technical degree students (varies by region)',
    url: 'https://buildyourfuture.withgoogle.com/scholarships',
    prepTip: 'Document community impact, peer mentoring, and technical project leadership clearly in short-answer essays.',
  },
  {
    id: 'opp-kaggle',
    title: 'Kaggle Competitions',
    organizer: 'Kaggle (Google)',
    category: 'competition',
    isVerifiedPortal: true,
    verificationLabel: 'Verified Official Portal',
    verificationNote:
      'Links to the official Kaggle competitions hub where active datasets and timelines are published.',
    timeline: 'Ongoing & featured tracks — check portal for dates',
    mode: 'Online',
    tags: ['Machine Learning', 'Data Science', 'LLMs', 'Python'],
    description:
      'Compete on real-world ML, NLP, computer vision, and tabular challenges while building public notebooks.',
    eligibility: 'Open globally',
    url: 'https://www.kaggle.com/competitions',
    prepTip: 'Start with a "Getting Started" competition and publish a clean baseline + error-analysis notebook.',
  },
  {
    id: 'opp-codeforces',
    title: 'Codeforces Rated Contests',
    organizer: 'Codeforces',
    category: 'competition',
    isVerifiedPortal: true,
    verificationLabel: 'Verified Official Portal',
    verificationNote:
      'Links directly to the official Codeforces contest calendar for verified upcoming rounds.',
    timeline: 'Weekly Div. 2 / Div. 3 / Div. 4 rounds — check schedule',
    mode: 'Online',
    tags: ['Algorithms', 'Data Structures', 'Competitive Programming', 'C++ / Python'],
    description:
      'Regular timed algorithmic contests to sharpen problem solving and technical interview speed.',
    eligibility: 'Open to all programmers',
    url: 'https://codeforces.com/contests',
    prepTip: 'Upsolve 1–2 problems immediately after every contest to steadily raise your rating.',
  },
  {
    id: 'opp-leetcode',
    title: 'LeetCode Weekly & Biweekly Contests',
    organizer: 'LeetCode',
    category: 'competition',
    isVerifiedPortal: true,
    verificationLabel: 'Verified Official Portal',
    verificationNote:
      'Links to the official LeetCode contest portal.',
    timeline: 'Weekly & biweekly — check portal schedule',
    mode: 'Online',
    tags: ['DSA', 'Interview Prep', 'JavaScript', 'Python'],
    description:
      '90-minute coding rounds simulating software engineering technical assessment environments.',
    eligibility: 'Open globally',
    url: 'https://leetcode.com/contest/',
    prepTip: 'Aim to consistently solve Q1–Q3 within 45 minutes before studying editorial solutions for Q4.',
  },
  {
    id: 'opp-github-pack',
    title: 'GitHub Student Developer Pack',
    organizer: 'GitHub Education',
    category: 'scholarship',
    isVerifiedPortal: true,
    verificationLabel: 'Verified Official Portal',
    verificationNote:
      'Links to GitHub Education’s official student benefits portal (cloud credits, developer tools, domains).',
    timeline: 'Available year-round for verified students',
    mode: 'Online',
    tags: ['Cloud Credits', 'DevTools', 'Hosting', 'Student Benefits'],
    description:
      'Free access to cloud infrastructure, developer tools, and learning subscriptions for verified students.',
    eligibility: 'Enrolled students (13+) with valid academic verification',
    url: 'https://education.github.com/pack',
    prepTip: 'Verify with your academic email to unlock hosting & cloud credits for your portfolio projects.',
  },
  {
    id: 'opp-sample-ai-fellowship',
    title: 'AI Systems Engineering Summer Fellowship',
    organizer: 'Demo Tech Lab (Sample)',
    category: 'internship',
    isVerifiedPortal: false,
    verificationLabel: 'Sample / Demo Opportunity',
    verificationNote:
      'Illustrative sample listing included to demonstrate internship matching & tracking. Not a live external posting.',
    timeline: 'Sample illustration — no live deadline',
    mode: 'Hybrid / Remote (Sample)',
    tags: ['Full-Stack', 'React', 'Gemini API', 'Node.js', 'AI'],
    description:
      'Example 10-week engineering internship profile focused on building production AI workflows, evaluation harnesses, and React dashboards.',
    eligibility: 'Sample target: 2nd–Final year CS / AI students with 2+ shipped projects',
    url: null,
    prepTip: 'Demonstrate end-to-end ownership: deployed frontend, serverless API security, and structured prompt evaluation.',
  },
  {
    id: 'opp-sample-cloud-hack',
    title: 'Campus Cloud & AI Build Sprint',
    organizer: 'Student Developer Collective (Sample)',
    category: 'hackathon',
    isVerifiedPortal: false,
    verificationLabel: 'Sample / Demo Opportunity',
    verificationNote:
      'Illustrative sample hackathon card for demo purposes. Not an active external event.',
    timeline: 'Sample illustration — no live deadline',
    mode: '48-Hour Virtual Sprint (Sample)',
    tags: ['AI Agents', 'Vercel', 'Accessibility', 'Product Design'],
    description:
      'Example hackathon brief challenging student teams to solve education or civic workflows with grounded AI assistants.',
    eligibility: 'Sample target: Teams of 2–4 students',
    url: null,
    prepTip: 'Focus on one concrete user workflow, real API integration, and clean error handling over flashy mockups.',
  },
  {
    id: 'opp-sample-stem-grant',
    title: 'Future Builders STEM Micro-Grant',
    organizer: 'Open Engineering Foundation (Sample)',
    category: 'scholarship',
    isVerifiedPortal: false,
    verificationLabel: 'Sample / Demo Opportunity',
    verificationNote:
      'Illustrative sample scholarship card demonstrating eligibility tracking. Not a real grant application.',
    timeline: 'Sample illustration — no live deadline',
    mode: 'Project Micro-Grant (Sample)',
    tags: ['Open Source', 'Community', 'Hardware / AI', 'Student Grant'],
    description:
      'Example student micro-grant supporting open-source tooling, community workshops, and capstone research prototypes.',
    eligibility: 'Sample target: Undergraduate builders publishing open-source work',
    url: null,
    prepTip: 'Maintain a public GitHub README with architecture diagrams, benchmarks, and clear impact metrics.',
  },
];
