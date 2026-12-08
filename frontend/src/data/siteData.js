export const CLUB_INFO = {
  name: 'InnoSphere',
  tagline: 'Where Ideas Meet Innovation.',
  supportingText: 'Explore. Research. Build. Innovate.',
  intro:
    'InnoSphere is an interdisciplinary college club open to students from all academic departments. We bring together curious minds to advance research, academic publications, artificial intelligence, science, engineering, creative design, and entrepreneurship.',
  copyrightHolder: 'InnoSphere College Club',
};

export const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Domains', href: '#domains' },
  { label: 'Projects', href: '#projects' },
  { label: 'Activities', href: '#activities' },
  { label: 'Team', href: '#team' },
  { label: 'Contact', href: '#contact' },
];

export const ABOUT_CONTENT = {
  overview:
    'InnoSphere serves as a permanent, student-driven innovation and research collective on campus. Rather than focusing on a single department or a single annual fest, the club operates year-round to bridge academic theory with practical engineering, design, and venture creation.',
  interdisciplinary:
    'Whether you study Computer Science, Mechanical Engineering, Life Sciences, Commerce, Design, or Humanities, InnoSphere provides shared mentorship, peer collaboration, and structured pathways to turn ideas into tangible outcomes.',
  vision:
    'To cultivate a campus-wide culture of interdisciplinary inquiry where students from every discipline collaborate to create meaningful research, technology, and real-world solutions.',
  mission:
    'To empower students through hands-on experimentation, academic paper writing, emerging technology exploration, creative problem-solving, and entrepreneurial thinking.',
  objectives: [
    'Encourage cross-departmental research teams and peer-reviewed academic publications.',
    'Build practical prototypes using AI, software, hardware, and scientific methods.',
    'Foster design thinking, technical communication, and collaborative leadership.',
    'Support early-stage startup ideas from validation to working minimum viable products.',
    'Host regular workshops, technical discussions, and interdisciplinary build sessions.',
    'Create an inclusive environment where beginners and experienced builders learn together.',
  ],
};

export const DOMAINS = [
  {
    id: 'research-publications',
    title: 'Research & Publications',
    icon: 'BookOpen',
    shortDesc: 'Academic inquiry, literature reviews, and student-led research papers.',
    description:
      'Guides members through problem formulation, experimental methodology, literature synthesis, and publishing in conferences and journals.',
    focusAreas: ['Literature Reviews', 'Paper Writing', 'Peer Feedback', 'Open Research'],
    featured: true,
  },
  {
    id: 'ai-emerging-tech',
    title: 'AI & Emerging Technologies',
    icon: 'Cpu',
    shortDesc: 'Machine learning, intelligent systems, and next-generation computing.',
    description:
      'Explores artificial intelligence, data science, cloud architectures, cybersecurity, and emerging computing paradigms through applied projects.',
    focusAreas: ['Machine Learning', 'Generative AI', 'Data Systems', 'Cloud & Edge'],
    featured: true,
  },
  {
    id: 'science-engineering',
    title: 'Science & Engineering',
    icon: 'Atom',
    shortDesc: 'Applied science, hardware prototyping, robotics, and systems engineering.',
    description:
      'Connects core scientific principles with electronics, IoT, sustainable engineering, and hardware-software integration.',
    focusAreas: ['IoT & Robotics', 'Embedded Systems', 'Applied Science', 'Sustainability'],
    featured: true,
  },
  {
    id: 'design-creative',
    title: 'Design & Creative Innovation',
    icon: 'Palette',
    shortDesc: 'UI/UX design, product thinking, visual storytelling, and human-centered systems.',
    description:
      'Blends aesthetics with usability to craft intuitive digital interfaces, product mockups, and accessible user experiences.',
    focusAreas: ['UI/UX Design', 'Design Systems', 'Prototyping', 'Creative Tech'],
    featured: false,
  },
  {
    id: 'entrepreneurship-startups',
    title: 'Entrepreneurship & Startups',
    icon: 'Rocket',
    shortDesc: 'Venture ideation, problem validation, business models, and pitch readiness.',
    description:
      'Helps student founders translate technical prototypes into viable products through customer discovery, strategy, and MVP iteration.',
    focusAreas: ['Idea Validation', 'Product Strategy', 'MVP Building', 'Pitch Decks'],
    featured: false,
  },
  {
    id: 'skills-collaboration',
    title: 'Skills & Collaboration',
    icon: 'Users',
    shortDesc: 'Interdisciplinary teamwork, version control, leadership, and peer mentorship.',
    description:
      'Strengthens foundational engineering and collaboration habits—from Git workflows and documentation to cross-department project delivery.',
    focusAreas: ['Peer Mentorship', 'Git & Tooling', 'Technical Writing', 'Team Delivery'],
    featured: false,
  },
];

export const PROJECTS_SHOWCASE = [
  {
    id: 'proj-placeholder-1',
    category: 'Research & Publications',
    status: 'Editable Placeholder',
    title: '[Research Paper / Study Title]',
    summary:
      'Replace this entry with an upcoming or published student research paper, abstract summary, and participating departments.',
    tags: ['[Department(s)]', '[Target Venue / Journal]', '[Year]'],
  },
  {
    id: 'proj-placeholder-2',
    category: 'Prototypes',
    status: 'Editable Placeholder',
    title: '[Hardware or Software Prototype Name]',
    summary:
      'Use this slot to showcase a working prototype built by InnoSphere members—describe the problem addressed and tech stack used.',
    tags: ['[Domain]', '[Tech Stack]', '[Team Lead Placeholder]'],
  },
  {
    id: 'proj-placeholder-3',
    category: 'Innovations',
    status: 'Editable Placeholder',
    title: '[Interdisciplinary Innovation Project]',
    summary:
      'Highlight cross-departmental student innovations, campus utility tools, or early-stage startup MVPs developed within the club.',
    tags: ['[Cross-Department]', '[Stage: Concept / MVP]', '[Semester]'],
  },
  {
    id: 'proj-placeholder-4',
    category: 'Research & Publications',
    status: 'Editable Placeholder',
    title: '[Applied AI / Engineering Study]',
    summary:
      'Document experimental findings, datasets evaluated, or open-source benchmarks contributed by club research cohorts.',
    tags: ['[AI & Emerging Tech]', '[Documentation Link]'],
  },
];

export const ACHIEVEMENT_PLACEHOLDERS = [
  {
    title: '[Achievement / Recognition Title 01]',
    detail: 'Editable placeholder for future hackathon awards, paper acceptances, or grants.',
  },
  {
    title: '[Achievement / Recognition Title 02]',
    detail: 'Editable placeholder for interdisciplinary competition milestones or patents.',
  },
  {
    title: '[Achievement / Recognition Title 03]',
    detail: 'Editable placeholder for club-wide recognitions and institutional honors.',
  },
];

export const ACTIVITIES = [
  {
    id: 'workshops',
    title: 'Hands-On Workshops',
    icon: 'Wrench',
    cadence: '[Schedule Placeholder — e.g., Bi-weekly]',
    description:
      'Practical, beginner-friendly sessions covering programming, AI tools, hardware prototyping, UI/UX workflows, and research methods.',
  },
  {
    id: 'seminars',
    title: 'Seminars & Expert Talks',
    icon: 'Presentation',
    cadence: '[Schedule Placeholder — e.g., Monthly]',
    description:
      'Guest lectures and faculty-led talks exploring current breakthroughs in science, technology, academic publishing, and industry.',
  },
  {
    id: 'hackathons',
    title: 'Hackathons & Build Sprints',
    icon: 'Code2',
    cadence: '[Schedule Placeholder — e.g., Semesterly]',
    description:
      'Collaborative rapid-prototyping sprints where interdisciplinary teams design, build, and present working solutions.',
  },
  {
    id: 'competitions',
    title: 'Competitions & Challenges',
    icon: 'Trophy',
    cadence: '[Schedule Placeholder — Seasonal]',
    description:
      'Internal and inter-collegiate technical, design, and case challenges that sharpen analytical and presentation skills.',
  },
  {
    id: 'discussions',
    title: 'Technical Discussions',
    icon: 'MessageSquareCode',
    cadence: '[Schedule Placeholder — Weekly / Open]',
    description:
      'Paper reading circles, technology debates, and peer project critiques designed to spark curiosity across departments.',
  },
  {
    id: 'startup-activities',
    title: 'Startup & Ideation Labs',
    icon: 'Lightbulb',
    cadence: '[Schedule Placeholder — Cohort-based]',
    description:
      'Idea validation clinics, product feedback sessions, and founder-style pitch practice for aspiring student entrepreneurs.',
  },
];

export const TEAM_GROUPS = [
  {
    groupName: 'Faculty Coordinators',
    members: [
      {
        role: 'Faculty Coordinator',
        name: '[Faculty Coordinator Name]',
        department: '[Department & Designation]',
        note: 'Academic guidance & institutional mentorship',
      },
      {
        role: 'Faculty Co-Coordinator',
        name: '[Faculty Co-Coordinator Name]',
        department: '[Department & Designation]',
        note: 'Research & interdisciplinary oversight',
      },
    ],
  },
  {
    groupName: 'Student Leadership',
    members: [
      {
        role: 'Club President / Lead',
        name: '[Student Lead Name]',
        department: '[Department & Year]',
        note: 'Overall club vision & operations',
      },
      {
        role: 'Vice President / Operations Lead',
        name: '[Student Co-Lead Name]',
        department: '[Department & Year]',
        note: 'Cross-domain coordination & events',
      },
      {
        role: 'Research & Documentation Lead',
        name: '[Secretary / Research Lead Name]',
        department: '[Department & Year]',
        note: 'Publications & knowledge archives',
      },
    ],
  },
  {
    groupName: 'Domain Leads',
    members: [
      {
        role: 'Research & Publications Lead',
        name: '[Domain Lead Name]',
        department: '[Department Placeholder]',
        note: 'Academic writing & peer review cohorts',
      },
      {
        role: 'AI & Emerging Tech Lead',
        name: '[Domain Lead Name]',
        department: '[Department Placeholder]',
        note: 'ML, data, and emerging tech tracks',
      },
      {
        role: 'Science & Engineering Lead',
        name: '[Domain Lead Name]',
        department: '[Department Placeholder]',
        note: 'Hardware, robotics, and applied science',
      },
      {
        role: 'Design & Creative Lead',
        name: '[Domain Lead Name]',
        department: '[Department Placeholder]',
        note: 'UI/UX, branding, and product design',
      },
      {
        role: 'Entrepreneurship Lead',
        name: '[Domain Lead Name]',
        department: '[Department Placeholder]',
        note: 'Startup ideation and MVP clinics',
      },
      {
        role: 'Skills & Collaboration Lead',
        name: '[Domain Lead Name]',
        department: '[Department Placeholder]',
        note: 'Onboarding, workshops, and peer learning',
      },
    ],
  },
  {
    groupName: 'General Members',
    members: [
      {
        role: 'Open Interdisciplinary Cohort',
        name: '[Active Member Roster]',
        department: 'All College Departments',
        note: 'Students from engineering, science, design, management, and humanities collaborating across tracks.',
      },
    ],
  },
];

export const ANNOUNCEMENTS = [
  {
    id: 'ann-1',
    tag: 'Membership',
    title: '[Announcement Placeholder: Semester Onboarding]',
    date: '[Date Placeholder]',
    body: 'Update this notice with induction dates, orientation room details, or open project team calls.',
  },
  {
    id: 'ann-2',
    tag: 'Research',
    title: '[Announcement Placeholder: Call for Project Proposals]',
    date: '[Date Placeholder]',
    body: 'Share submission deadlines or mentor office hours for students proposing new interdisciplinary projects.',
  },
];

export const FAQS = [
  {
    q: 'Who can join InnoSphere?',
    a: 'InnoSphere is open to students from all departments and years of study. No prior advanced experience is required—curiosity and willingness to collaborate are what matter most.',
  },
  {
    q: 'Do I need to know coding or AI before joining?',
    a: 'Not at all. While AI and software are major domains, we equally value science, hardware engineering, UI/UX design, academic writing, research, and entrepreneurship.',
  },
  {
    q: 'Can I participate in more than one domain?',
    a: 'Yes. You can select a primary domain during registration and collaborate across other domains as your interests evolve.',
  },
  {
    q: 'How are real projects, events, and team details updated?',
    a: 'All club data—including team members, projects, announcements, and contact channels—is stored cleanly in src/data/siteData.js and ready to connect to a backend or CMS.',
  },
];

export const CONTACT_INFO = {
  email: '[innosphere-club@college-domain.edu]',
  location: '[Campus Innovation Center / Room Placeholder]',
  hours: '[Club Meeting Hours Placeholder]',
  socials: [
    { label: 'LinkedIn', handle: '[LinkedIn URL Placeholder]', href: '#contact' },
    { label: 'GitHub', handle: '[GitHub Org Placeholder]', href: '#contact' },
    { label: 'Instagram', handle: '[@innosphere.college Placeholder]', href: '#contact' },
  ],
};
