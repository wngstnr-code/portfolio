// All portfolio content lives here. Edit this file to make the OS yours.

export const profile = {
  name: 'Wangsit Nursyahada',
  role: 'Software Engineer',
  location: 'Indonesia',
  tagline: 'Student by day, builder by night (and during hackathons, both).',
  about: [
    "Hey, I'm Wangsit! I'm a software engineering student who learns best by shipping things: side projects, weekend experiments, and more hackathon builds than my sleep schedule would like.",
    'I work across the whole stack. On the frontend I care about interfaces that feel fast and a little bit fun (like this tiny OS you are using right now). On the backend I like designing clean APIs and figuring out how data should flow. Lately I have been spending a lot of time in Web3, building dApps and smart contracts and learning what it takes to put real products on-chain.',
    "Hackathons taught me to go from idea to working demo in a couple of days, work with people I just met, and keep calm when the deploy breaks five minutes before judging. I'm always up for a new challenge, so if you have an interesting problem or a team that needs another builder, let's talk!",
  ],
  // Taken from the stacks used across github.com/wngstnr-code
  skills: [
    { group: 'Languages', items: ['TypeScript', 'JavaScript', 'Solidity', 'Rust', 'Python', 'Go'] },
    { group: 'Frontend', items: ['Next.js', 'React', 'Tailwind CSS', 'Three.js', 'GSAP'] },
    { group: 'Backend', items: ['Node.js', 'Express', 'Fastify', 'Socket.IO', 'Supabase', 'PostgreSQL', 'Drizzle', 'MongoDB'] },
    { group: 'Web3', items: ['viem', 'wagmi', 'Foundry', 'Reown AppKit'] },
  ],
  email: 'wangsitsada1234@gmail.com',
  links: [
    { label: 'GitHub', url: 'https://github.com/wngstnr-code' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/wangsitnursyahada' },
    { label: 'X / Twitter', url: 'https://x.com/Dudung_gg' },
  ],
  resumeUrl: '', // TODO: put the PDF in os/public and set this to e.g. '/resume.pdf'
}

export type Project = {
  name: string
  year: string
  summary: string
  stack: string[]
  url?: string
  repo?: string
}

export const projects: Project[] = [
  {
    name: '3D Portfolio',
    year: '2026',
    summary: 'This website: a Three.js room with a working retro computer inside.',
    stack: ['Three.js', 'TypeScript', 'React'],
    repo: 'https://github.com/your-username/portfolio',
  },
  {
    name: 'Project Two',
    year: '2025',
    summary: 'Short description of what it does and what you were responsible for.',
    stack: ['Next.js', 'PostgreSQL'],
    url: 'https://example.com',
  },
  {
    name: 'Project Three',
    year: '2024',
    summary: 'Another project. Mention the impact: users, speed, revenue, awards.',
    stack: ['React Native', 'Firebase'],
  },
]

export type Job = {
  company: string
  title: string
  period: string
  points: string[]
}

export const experience: Job[] = [
  {
    company: 'Company A',
    title: 'Frontend Developer',
    period: '2024 – Now',
    points: ['What you built or shipped.', 'A measurable result you are proud of.'],
  },
  {
    company: 'Company B',
    title: 'Web Developer Intern',
    period: '2023',
    points: ['What you learned and delivered.'],
  },
]
