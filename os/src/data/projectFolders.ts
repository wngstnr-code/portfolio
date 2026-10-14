// The folders of the Projects window, in this order. Each project picks its folder with `topic` in profile.ts.
import type { FolderBadge } from '../components/icons.tsx'
import { projects, type Project } from './profile.ts'
import { when } from './timeline.ts'

export type FolderInfo = {
  name: string
  badge: FolderBadge
  // One line for the folder list on the Projects overview
  blurb: string
  // The story at the top of the folder page
  story: string[]
  // What each project brings to the folder's theme, keyed by project name
  angles: Record<string, string>
  // Optional last word under the project list
  closing?: string
}

export const projectFolders: FolderInfo[] = [
  {
    name: 'Tokenized stocks',
    badge: 'chart',
    blurb:
      'Tokenized stocks trade on-chain around the clock, but the real market closes every night and every weekend. Each of these takes on a different side of that gap.',
    story: [
      'Tokenized stocks are shares of real companies, wrapped as tokens. On-chain they trade around the clock, but the price they follow only moves while the US market is open. Every night and every weekend there is a gap: the token keeps trading, the reference price stands still, and when the market reopens it can jump.',
      'That gap is where people get hurt. A loan that looks safe on Friday can be underwater on Monday, and a trade made in the middle of the night has no fair price to compare against. Between August and October 2026 I took on this problem four times, on four different chains, each time from a different side.',
    ],
    angles: {
      Reckonz:
        'Pricing, on X Layer: a fair-value oracle that refuses to publish a price it cannot defend, and trades sized to what the pools can actually take.',
      Nokturn:
        'Execution, on Robinhood Chain: orders cleared in batch auctions, with every fill published next to a venue baseline so traders can see the price they got.',
      Halyard:
        'Borrowing, on BNB Chain: loans against bStocks on Venus get de-risked before the weekend close, in one atomic transaction.',
      Levra:
        'The whole account, on Monad: long, short and lending in one place, with risk limits that tighten before the market closes.',
    },
    closing:
      'Looking back, all four come down to the same question: what is a fair price while the real market is closed, and who pays when the answer is wrong?',
  },
  {
    name: 'Proof & trust',
    badge: 'shield',
    blurb:
      "Claims that usually ask you to take someone's word for it, turned into something you can check on-chain: compliance, originality, a sealed strategy and a credit history.",
    story: [
      "A lot of systems still run on someone's word: a PDF certificate, a claim that a work is original, a strategist promising to follow the rules, a credit history nobody outside one chain can see. These four projects each take one of those promises and turn it into something anyone can check on-chain.",
      'They use different tools to get there, from attestations and bonds to trusted hardware and block proofs. The idea behind them is the same: trust the proof, not the person making the claim.',
    ],
    angles: {
      SealedFi:
        'A trading strategy that stays secret inside a trusted execution environment, while the vault on Flare checks every order it signs against guardrails set in advance.',
      Cachet:
        'Originality certificates for digital work, backed by a bond: if the work turns out to be a copy, the current holder gets paid.',
      Corolary:
        'Real Aave repayments on Ethereum, proven on Creditcoin and turned into a credit score that lowers the collateral a borrower needs.',
      Snitch:
        'EUDR compliance attestations on Base that revoke themselves when new satellite alerts contradict the evidence.',
    },
  },
  {
    name: 'Community apps',
    badge: 'people',
    blurb: 'Apps for everyday people: football tournaments, an arcade game and a way to report public problems.',
    story: [
      'Not everything I build is for traders. These three are for everyday people: amateur football teams, players looking for a quick game, and citizens who want a public problem fixed.',
      'They are also where my competition story started. Laporin Aja! was my first real competition, at GEMASTIK XVIII. PassChick won my first hackathon at Monad Blitz Jogja, and Tarkam became my biggest win so far a few months later.',
    ],
    angles: {
      'Laporin Aja!':
        'A place for citizens to report public problems, track them with a code and upvote the ones that matter most. I built the frontend.',
      PassChick:
        'A chicken-crossing crash game on Celo, where a Trust Passport keeps bots out and the backend signs every result for on-chain settlement.',
      Tarkam:
        'Prize money for grassroots football tournaments, held in an escrow contract the organizer cannot withdraw from.',
    },
  },
  {
    name: 'Real-world assets',
    badge: 'gold',
    blurb: 'Bringing real cash flows on-chain: unpaid invoices and Indonesian nickel revenue.',
    story: [
      'Some useful money is stuck off-chain: an invoice that will only be paid in 60 days, or revenue from nickel production that ordinary people cannot buy a piece of. These two projects bring that kind of cash flow on-chain, so it can be sold, split and checked.',
      'Both pay out in USDC, and both keep the numbers that matter on-chain where anyone can read them.',
    ],
    angles: {
      Tanur:
        'A claim on Indonesian nickel revenue on Stellar, paid out in USDC, with an AI oracle that checks production data before it reaches the chain.',
      Dayzro:
        'Invoices the buyer has accepted become receivables on Arc that a supplier can sell for USDC on day zero.',
    },
  },
  {
    name: 'Machine learning',
    badge: 'network',
    blurb: 'Models built from scratch to understand how they work, not just how to call them.',
    story: [
      'Before most of my hackathon work, I spent time on the basics of machine learning. This project was about understanding a model by writing it myself instead of importing it from a library.',
    ],
    angles: {
      'Traffic Volume Prediction':
        'A weighted k-nearest neighbors regressor written from scratch in NumPy, predicting hourly traffic on Interstate 94 from the time, the weather and holidays.',
    },
  },
]

export type Folder = FolderInfo & { items: Project[] }

// Inside a folder, projects go in the order I built them.
// profile.ts lists newer projects first, so within the same month the later entry is the older one.
export const folders: Folder[] = projectFolders.map((f) => ({
  ...f,
  items: projects
    .filter((p) => p.topic === f.name)
    .sort((a, b) => when(a.date) - when(b.date) || projects.indexOf(b) - projects.indexOf(a)),
}))
export const folderOf = (p: Project) => folders.find((f) => f.items.includes(p))!
