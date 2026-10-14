// All portfolio content lives here. Edit this file to make the OS yours.

export const profile = {
  name: 'Wangsit Nursyahada',
  role: 'Software Engineer',
  location: 'Indonesia',
  tagline: 'Student by day, builder by night (and during hackathons, both).',
  // Shown under the "Welcome" heading in About Me
  intro: [
    "I'm an Information Engineering student at Universitas Gadjah Mada in Yogyakarta, and I build full stack and Web3 products, most of them at hackathons.",
  ],
  // The "About Me" story, in order
  about: [
    'I wrote my first lines of code in mid 2024, because I wanted to get into Information Engineering at Universitas Gadjah Mada. I got in, and I have been building things ever since.',
    'Campus life started fast. In my first semester I joined the event team of Open House DTETI UGM, the open house of my department, and a year later I came back to it as a sub coordinator.',
    'My first real competition was GEMASTIK XVIII in 2025, where I represented UGM in Software Development. I built the frontend of Laporin Aja!, a platform where citizens across Indonesia report public problems, track them, and upvote the reports that matter most.',
    'My first hackathon came after that: Monad Blitz Jogja Vol. 1, and it was fully offline. Six hours to build on site, then straight into pitching, with the winners announced the same day. Our team took 1st place with PassChick, a skill-based Web3 arcade game.',
    'That win is what pulled me into Web3 and into hackathons for good. We kept building PassChick and reached the Top 10 of Celo Proof of Ship, as the 1st ranked project from Indonesia. A few months later Tarkam, on-chain prize escrow for grassroots football tournaments, won Overall Winner and the WDK track at the Tether Developers Cup, and Snitch took 3rd place at ChainHack.',
    'Lately I keep coming back to one problem: tokenized stocks. They trade on-chain around the clock, but the real market closes every night and every weekend, and that gap is where people get hurt. Nokturn, Reckonz, Halyard and Levra each take on a different side of it, and along the way I moved closer to smart contracts, which is where I spend most of my time now.',
  ],
  howIWork: [
    'I learn best by shipping things: side projects, weekend experiments, and more hackathon builds than my sleep schedule would like.',
    'I work across the whole stack. On the frontend I care about interfaces that feel fast and a little bit fun, like this tiny OS. On the backend I like designing clean APIs and figuring out how data should flow. On-chain, I write smart contracts in Solidity and test them with Foundry, often against a fork of the real network.',
    'Hackathons taught me to go from idea to working demo in a couple of days, work with people I just met, and keep calm when the deploy breaks five minutes before judging.',
  ],
  hobbies: [
    'When I am not coding, you will usually find me doing sports: jogging, badminton, volleyball, whatever is on that day.',
    'Sport is also how I get unstuck. When a bug refuses to move, I go for a run or a game instead of staring at the screen, and I come back with a clearer head.',
  ],
  // "About This Site" in About Me
  site: [
    'This portfolio is a tiny Windows 95 style OS called wngstnr, running on a computer in a 3D room. It is always night in there, it is raining outside, and the rain gets quieter as the camera moves in to the screen.',
    'Every window is a small app: the MS-DOS Prompt knows commands about me, the Task Manager shows live stats from my GitHub, and there are Minesweeper, Snake and a guestbook for when you need a break. Take a look around the desk too. There is a trophy, a system design sketch, and a rubber duck that has heard about most of my bugs.',
  ],
  // Photos in the About Me story. Each one shows right after the paragraph at index `after` in `about`,
  // and figures are numbered in reading order. A hackathon photo would go after 3 (Monad Blitz Jogja).
  storyPhotos: [
    {
      after: 0,
      src: `${import.meta.env.BASE_URL}photo.jpg`,
      width: 800,
      height: 652,
      alt: 'Wangsit seen through Photo Booth on a laptop screen',
      caption: 'A real photo of me, as seen by my own laptop :)',
    },
  ],
  // Optional photo for "Outside of Code", e.g. `${import.meta.env.BASE_URL}photo-sport.jpg`
  hobbyPhoto: undefined as string | undefined,
  // Taken from the stacks used across github.com/wngstnr-code
  skills: [
    { group: 'Languages', items: ['TypeScript', 'JavaScript', 'Solidity', 'Rust', 'Python', 'Go'] },
    { group: 'Frontend', items: ['Next.js', 'React', 'Tailwind CSS', 'Three.js', 'GSAP'] },
    { group: 'Backend', items: ['Node.js', 'Express', 'Fastify', 'Socket.IO', 'Supabase', 'PostgreSQL', 'Drizzle', 'MongoDB'] },
    { group: 'Web3', items: ['viem', 'wagmi', 'Foundry', 'Reown AppKit'] },
  ],
  email: 'wangsitsada1234@gmail.com',
  // Pinned at the top of the Guestbook
  guestbookWelcome:
    "Hi, I'm Wangsit! Thanks for stopping by. Leave a note, a link to your own work, or just say hi. I read every message and reply when I can.",
  // Shown in the Contact window, with a live clock in this time zone
  city: 'Yogyakarta, Indonesia',
  timeZone: 'Asia/Jakarta',
  timeZoneLabel: 'WIB, UTC+7',
  // What the Contact window says I am open to
  contactIntro: [
    "I'm open to internships, freelance projects and remote work. If you have one of those, or you just want to talk about an idea or build something together, I would love to hear from you.",
    'Email is the fastest way to reach me. Send a message below and it lands straight in my inbox, or copy my address and use whatever you like.',
  ],
  links: [
    { label: 'GitHub', url: 'https://github.com/wngstnr-code' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/wangsitnursyahada' },
    { label: 'X / Twitter', url: 'https://x.com/Dudung_gg' },
  ],
  resumeUrl: `${import.meta.env.BASE_URL}CV_Wangsit_Nursyahada.pdf`,
}

export type Project = {
  name: string
  role: string
  logo: string
  date: string
  summary: string
  stack: string[]
  event?: string
  awards?: string[]
  // The folder the project lives in, in the Projects window
  topic: string
  url?: string
  repo?: string
}

const gh = (name: string) => `https://github.com/wngstnr-code/${name}`
// Logos live in os/public/logos; BASE_URL keeps paths right when served under /os/
const logo = (file: string) => `${import.meta.env.BASE_URL}logos/${file}`

export const projects: Project[] = [
  {
    name: 'Tarkam',
    topic: 'Community apps',
    role: 'Full Stack Engineer',
    logo: logo('tarkam.png'),
    date: 'Jul 2026',
    event: 'Tether Developers Cup 2026',
    awards: ['Overall Winner', 'WDK Track Winner'],
    summary:
      'On-chain prize escrow for grassroots football tournaments in Indonesia. Entry fees and prizes move in USDT through self-custodial Tether WDK wallets, and an escrow contract makes sure organizers can never run off with the prize pot. Anyone can verify the pot on a public page, no account needed.',
    stack: ['Next.js', 'Tether WDK', 'Solidity', 'ethers', 'Zustand'],
    url: 'https://tarkam.vercel.app',
    repo: gh('tarkam'),
  },
  {
    name: 'PassChick',
    topic: 'Community apps',
    role: 'Backend Engineer',
    logo: logo('passchick.png'),
    date: 'Apr 2026',
    event: 'Monad Blitz Jogja · Celo Proof of Ship',
    awards: ['1st Place, Monad Blitz Jogja', 'Top 10, Celo Proof of Ship (May), 1st ranked project from Indonesia'],
    summary:
      'A skill-based Web3 arcade game: log in with your wallet, play in real time, climb the leaderboard, and get rewards settled on-chain.',
    stack: ['Next.js', 'Three.js', 'Socket.IO', 'Express', 'Supabase', 'Solidity', 'wagmi'],
    url: 'https://passchick.xyz',
    repo: gh('PassChick'),
  },
  {
    name: 'Snitch',
    topic: 'Proof & trust',
    role: 'Backend & Smart Contract Engineer',
    logo: logo('snitch.svg'),
    date: 'Aug 2026',
    event: 'ChainHack 2026 by CCACC',
    awards: ['3rd Place'],
    summary:
      'Living compliance attestations for the EU deforestation regulation (EUDR). An AI agent checks exporter claims against satellite deforestation alerts, a human signs off, and the resulting attestation on Base revokes itself when new evidence contradicts it.',
    stack: ['Next.js', 'Vercel AI SDK', 'EAS', 'Base', 'Drizzle', 'viem'],
    url: 'https://snitch-lyart.vercel.app',
    repo: gh('snitch'),
  },
  {
    name: 'Levra',
    topic: 'Tokenized stocks',
    role: 'Smart Contract Engineer',
    logo: logo('levra.svg'),
    date: 'Oct 2026',
    event: 'Monad Metropolis (Onchain Finance & Trading track)',
    summary:
      'A margin account for tokenized stocks on Monad: go long with leverage, short, or lend for interest from one account. Each trade opens in one transaction with a Morpho flash loan and a KyberSwap route, positions stay in the user\'s own Morpho account, and risk limits tighten before the US market closes so a weekend gap does not catch anyone off guard.',
    stack: ['Solidity', 'Foundry', 'Morpho', 'Next.js', 'Privy', 'wagmi', 'Hono'],
    url: 'https://levra-mon.vercel.app',
    repo: gh('levra'),
  },
  {
    name: 'Halyard',
    topic: 'Tokenized stocks',
    role: 'Full Stack Engineer',
    logo: logo('halyard.svg'),
    date: 'Oct 2026',
    event: 'BNB Hack: Tokenized Stocks Edition',
    summary:
      'Borrow more against tokenized stocks on BNB Chain, safely. Halyard de-risks bStock loans on Venus before the US market closes for the weekend or when health gets low, using a flash loan, a PancakeSwap sale and a repay in one atomic transaction, so a weekend gap costs a few dollars instead of a 10% liquidation.',
    stack: ['Solidity', 'Foundry', 'Next.js', 'wagmi', 'viem', 'Chakra UI'],
    url: 'https://halyard-bnb.vercel.app',
    repo: gh('halyard'),
  },
  {
    name: 'Nokturn',
    topic: 'Tokenized stocks',
    role: 'Smart Contract Engineer',
    logo: logo('nokturn.svg'),
    date: 'Sep 2026',
    event: 'Arbitrum Open House Singapore Buildathon',
    summary:
      'Intent-based settlement for tokenized equities on Robinhood Chain. Orders clear in batch auctions at session boundaries, and every execution is published next to a venue baseline so users can see the price they actually got.',
    stack: ['Next.js', 'Fastify', 'Solidity', 'Rust (Stylus)', 'wagmi', 'Three.js'],
    url: 'https://nokturn-cyan.vercel.app',
    repo: gh('nokturn'),
  },
  {
    name: 'Dayzro',
    topic: 'Real-world assets',
    role: 'Full Stack Engineer',
    logo: logo('dayzro.svg'),
    date: 'Sep 2026',
    event: 'Arc Microgrants',
    summary:
      'Get paid on day zero. Buyer-accepted invoices become transferable on-chain receivables on Arc, so businesses can sell them instead of waiting weeks for payment.',
    stack: ['Next.js', 'Solidity', 'Foundry', 'wagmi', 'GSAP', 'Three.js'],
    url: 'https://dayzro.vercel.app',
    repo: gh('dayzro'),
  },
  {
    name: 'Reckonz',
    topic: 'Tokenized stocks',
    role: 'Backend & Smart Contract Engineer',
    logo: logo('reckonz.svg'),
    date: 'Aug 2026',
    event: 'X Layer AI Season Hackathon (AI-RWA track)',
    summary:
      'Non-custodial execution and risk tooling for tokenized equities on X Layer: a fair-value oracle that withholds a price rather than guessing, capacity-aware execution planning, and fills bounded on-chain by Permit2 and a policy guard.',
    stack: ['Next.js', 'Solidity', 'Foundry', 'viem', 'Uniswap v3', 'Gemini API'],
    url: 'https://reckonz.xyz',
    repo: gh('reckonz'),
  },
  {
    name: 'Corolary',
    topic: 'Proof & trust',
    role: 'Backend & Smart Contract Engineer',
    logo: logo('corolary.svg'),
    date: 'Aug 2026',
    event: 'BUIDL CTC 2026 Fall',
    summary:
      'Portable on-chain credit history. Corolary proves real Aave repayments on Ethereum mainnet through the Attestcoin Protocol, turns them into a credit score on Creditcoin, and lets borrowers with a proven track record lock less collateral (150% down to 110%).',
    stack: ['Next.js', 'Solidity', 'Foundry', 'Hono', 'PostgreSQL', 'wagmi', 'GSAP'],
    url: 'https://corolary.vercel.app',
    repo: 'https://github.com/Nabil-Aufa/Corolary',
  },
  {
    name: 'Cachet',
    topic: 'Proof & trust',
    role: 'Backend & Frontend Engineer',
    logo: logo('cachet.svg'),
    date: 'Jul 2026',
    event: 'OKX.AI Genesis Hackathon',
    summary:
      'Collateralized "first-seen" certificates for digital work. Creators mint a certificate backed by real collateral; if the work turns out to be a copy, the current holder gets paid. AI agents use it through a pay-per-call x402 API, live on X Layer mainnet.',
    stack: ['Solidity', 'Fastify', 'x402', 'MCP', 'viem', 'Python'],
    url: 'https://cachetprotocol.vercel.app',
    repo: gh('cachet'),
  },
  {
    name: 'SealedFi',
    topic: 'Proof & trust',
    role: 'Backend & Frontend Engineer',
    logo: logo('sealedfi.svg'),
    date: 'Jul 2026',
    event: 'Flare Summer Signal',
    summary:
      'Proof of Alpha: on-chain asset management on Flare. Trading strategies stay sealed inside a trusted execution environment, NAV comes from the FTSO oracle, and risk guardrails are enforced on-chain.',
    stack: ['Solidity', 'Go', 'Next.js', 'wagmi', 'Flare TEE'],
    url: 'https://sealedfi.xyz',
    repo: gh('SealedFi'),
  },
  {
    name: 'Tanur',
    topic: 'Real-world assets',
    role: 'Full Stack Engineer',
    logo: logo('tanur.svg'),
    date: 'Jul 2026',
    event: 'APAC Stellar Hackathon 2026',
    summary:
      "Tokenized Indonesian nickel revenue on Stellar. Investors buy a fractional, yield-bearing claim on real nickel production and earn USDC, with an AI oracle that rejects bad data before it reaches the chain.",
    stack: ['Rust (Soroban)', 'Stellar', 'TypeScript', 'Python'],
    url: 'https://tanur.app',
    repo: gh('Tanur'),
  },
  {
    name: 'Traffic Volume Prediction',
    topic: 'Machine learning',
    role: 'Machine Learning Engineer',
    logo: logo('traffic-knn.svg'),
    date: 'Mar 2026',
    summary:
      'Predicting hourly traffic on Interstate 94 (Minneapolis-St Paul) with a Weighted K-Nearest Neighbors regressor implemented from scratch. Covers data cleaning, exploratory analysis of time and weather effects, and model tuning on 48k rows of real traffic data.',
    stack: ['Python', 'Jupyter', 'NumPy', 'pandas', 'Matplotlib', 'Seaborn'],
    repo: gh('Traffic_Volume_Prediction_WeightedKNN'),
  },
  {
    name: 'Laporin Aja!',
    topic: 'Community apps',
    role: 'Frontend Engineer',
    logo: logo('laporinaja.png'),
    date: 'Aug 2025',
    event: 'GEMASTIK XVIII 2025 (Software Development)',
    summary:
      'A public complaint platform for citizens across Indonesia. People can report problems like broken street lights, polluted rivers or crime through the website or WhatsApp, track the status of each report, and upvote reports from others so the most urgent issues rise to the top.',
    stack: ['React', 'Vite', 'React Router', 'Tailwind CSS'],
    url: 'https://laporinaja-woad.vercel.app',
    repo: 'https://github.com/AncungAulia/laporinaja',
  },
]

// A project can be submitted to several events, written as "Event A · Event B"
export const eventCount = projects.reduce((n, p) => n + (p.event ? p.event.split(' · ').length : 0), 0)

export type Job = {
  company: string
  title: string
  period: string
  // A short paragraph under the title, like the intro of a job description
  about?: string
  points: string[]
}

// Work experience (internships, freelance). The section stays hidden while this is empty.
export const experience: Job[] = []

export const organizations: Job[] = [
  {
    company: 'Open House DTETI UGM 2025 (KMTETI FT UGM)',
    title: 'Sub Coordinator of Event',
    period: 'Oct – Nov 2025',
    about:
      'Open House DTETI is the open house of my department at UGM, run by its student association KMTETI. A year after my first one, I came back to lead part of the event division.',
    points: [
      'Coordinated event division members through planning, preparation and the day itself.',
      'Helped run the program for more than 100 visitors.',
    ],
  },
  {
    company: 'Open House DTETI UGM 2024 (KMTETI FT UGM)',
    title: 'Staff of Event',
    period: 'Sep – Nov 2024',
    about: 'My first committee, joined in my first semester, as a member of the event division.',
    points: ['Helped plan the program, prepare the rundown and run the event on the day.'],
  },
]

export const education = {
  school: 'Universitas Gadjah Mada (UGM)',
  degree: 'Bachelor of Engineering in Information Engineering',
  period: '2024 – 2028 (expected)',
  location: 'Yogyakarta, Indonesia',
  about: 'Department of Electrical and Information Engineering (DTETI), Faculty of Engineering.',
}

export type Achievement = {
  title: string
  event: string
  date: string
  project: string
  prize?: string
  prizeUsd?: number
  note?: string
  badge?: string // defaults to a trophy
}

export const achievements: Achievement[] = [
  {
    title: 'Overall Winner & WDK Track Winner',
    event: 'Tether Developers Cup 2026',
    date: 'Jul 2026',
    project: 'Tarkam',
    prize: '$6,000 ($5,000 overall + $1,000 track)',
    prizeUsd: 6000,
  },
  {
    title: '1st Place',
    event: 'Monad Blitz Jogja',
    date: 'Apr 2026',
    project: 'PassChick',
    prize: '$600',
    prizeUsd: 600,
  },
  {
    title: '3rd Place',
    event: 'ChainHack 2026 by CCACC',
    date: 'Aug 2026',
    project: 'Snitch',
    prize: '$700',
    prizeUsd: 700,
  },
  {
    title: 'Top 10',
    event: 'Celo Proof of Ship (May)',
    date: 'May 2026',
    project: 'PassChick',
    note: '1st ranked project from Indonesia',
    prize: '$250',
    prizeUsd: 250,
  },
  {
    title: 'UGM Representative',
    event: 'GEMASTIK XVIII 2025 (Software Development)',
    date: 'Aug 2025',
    project: 'Laporin Aja!',
    badge: '🎖️',
  },
]
