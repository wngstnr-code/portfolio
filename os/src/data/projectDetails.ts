// Long-form write-ups for the Projects window, keyed by project name in profile.ts.
// A project without an entry here just shows its summary.

export type ProjectDetails = {
  screenshot?: string
  problem: string[]
  howItWorks: string[]
  whatIDid: string[]
  // Extra links next to the live site and repo, e.g. a demo video or pitch deck
  links: { label: string; url: string }[]
}

// Screenshots live in os/public/shots; BASE_URL keeps paths right when served under /os/
const shot = (slug: string) => `${import.meta.env.BASE_URL}shots/${slug}.jpg`

export const projectDetails: Record<string, ProjectDetails> = {
  'Tarkam': {
    screenshot: shot('tarkam'),
    problem: [
      'Indonesia runs thousands of grassroots football tournaments each year, called tarkam. Village cups and neighborhood leagues collect entry fees of Rp 200K to 2M per team and offer prize pools worth millions of rupiah. All of that money is cash, held personally by the organizing committee.',
      'Nobody can check that the pot exists. Prizes shrink, payouts arrive late, and in the worst cases organizers disappear with the money. For amateur teams this is the normal experience, and trust in the organizer is the only protection they have.',
    ],
    howItWorks: [
      'Tarkam is a Next.js app with no backend. Wallets are self-custodial and built on Tether WDK: a BIP-39 seed is generated on the device and stored encrypted with PBKDF2 and AES-GCM. Teams pay their entry fee in USDT on Sepolia, and a team only counts as paid when the on-chain balance covers it. Anyone can follow the pot through a public verify page.',
      'In the default mode the pot sits in the TarkamEscrow Solidity contract. The organizer has no withdraw function. Prizes can only go to registered teams after M-of-N team approvals, paid out in one executePayout transaction. If the organizer vanishes, a refund deadline lets every team pull its entry fee back. Captains join from their own phones, and an optional EIP-7702 module sponsors their gas.',
    ],
    whatIDid: [
      'Built the first versions of the app, from the Next.js scaffold and the self-custodial wallet layer to tournaments, brackets and on-chain team payments.',
      'Added the escrow payout and refund panels that call the TarkamEscrow contract through WDK.',
      'Wrote the captain join page with a QR share link, so each team approves and deposits from its own phone.',
      'Implemented the gasless captain path using WDK\'s EIP-7702 and ERC-4337 module.',
      'Added the English and Indonesian translations, the rule-based Wasit AI assistant, the unknown-depositors view, and the 51 contract and parser tests with an Etherscan verification script.',
    ],
    links: [
      { label: 'Demo video', url: 'https://youtu.be/CUrzHlDYxN0' },
      { label: 'Contract', url: 'https://sepolia.etherscan.io/address/0xd572cffB8d01f1FFD129A88F301209dA346E2d5f' },
    ],
  },
  'PassChick': {
    screenshot: shot('passchick'),
    problem: [
      'Crash games are easy to exploit with bots. A script can time its exit perfectly, drain rewards and make the game worse for real players.',
      'PassChick answers this with a Trust Passport, a tiered credential issued on-chain, and it only lets passport holders play.',
    ],
    howItWorks: [
      'PassChick is a chicken-crossing crash game on Celo mainnet. Players connect through MiniPay or any EVM wallet via Reown AppKit, deposit USDC into the GameVault contract, and start a session that locks the stake on-chain through GameSettlement. Gameplay runs in real time over Socket.io, and the frontend is Next.js with wagmi and viem.',
      'An Express and TypeScript backend is the authority on each game. It signs the result with an EIP-712 signature and relays it to the contract, and it never holds player funds. The vault splits balances into available, locked and treasury so players can audit them. TrustPassport is a backend-signed credential stored on-chain in tiers. Sessions and leaderboards live in Supabase. The contracts are Solidity with OpenZeppelin UUPS proxies.',
    ],
    whatIDid: [
      'Built the backend core: SIWE wallet authentication, the game and settlement services, the Socket.io gateway and the server bootstrap.',
      'Implemented the EIP-712 signing and on-chain settlement path, plus the blockchain listener and recovery worker.',
      'Added the vault, passport, faucet, player and leaderboard routes, and hardened auth with rate limiting and a mainnet faucet guard.',
      'Built the v2 backend foundation: monthly seasons, daily ticket claims, an operator batch executor and one-ticket play.',
      'Made the listener replay ticket events it missed while down, and wrote the Celo Sepolia staging runbook.',
    ],
    links: [
      { label: 'Contract (GameVault)', url: 'https://celoscan.io/address/0x8FB74c2a678811aECC6Ed98Bd5Bc70E1119b7B61' },
      { label: 'Contract (GameSettlement)', url: 'https://celoscan.io/address/0x29b5333E2fbd4de48BD5fe14b3972d6Af24aa01E' },
      { label: 'Contract (TrustPassport)', url: 'https://celoscan.io/address/0x4Bf6D3C0dBbC14eF0C7f2a4daeD7D97418Fc5aDf' },
    ],
  },
  'Snitch': {
    screenshot: shot('snitch'),
    problem: [
      'The EU deforestation regulation (EUDR) applies from 30 December 2026. Exporters of palm oil, rubber and timber must show plot-level geolocation and proof of no deforestation after 31 December 2020. Today the proof is usually a PDF certificate, signed once and valid for a year.',
      'If a plot is cleared a month later, the PDF still looks valid until the next audit. Audits also cost tens of thousands of euros per cycle, which smallholders cannot pay, so they risk being shut out of the EU market.',
    ],
    howItWorks: [
      'Snitch collects evidence with deterministic code: Global Forest Watch deforestation alerts decoded from public tiles, GLEIF legal-entity checks, OFAC and EU sanctions lists, and a cross-check of two RSPO mill datasets. An AI agent (Gemini 2.5 Flash, with zod-validated output) then challenges the exporter\'s claims. Every finding must cite an evidence ID in the bundle. Invented citations are rejected, and repeated failures give an INCONCLUSIVE result.',
      'A named human reviewer approves, rejects or overrides. Only then is an attestation issued through the Ethereum Attestation Service on Base Sepolia, with the evidence bundle hash anchored. A watcher runs every 15 minutes from GitHub Actions and re-reads the newest satellite tiles. If new alerts contradict the evidence window, it calls revoke(). The README shows one attestation that revoked itself 162 seconds after issuance.',
    ],
    whatIDid: [
      'Built the evidence connectors for Global Forest Watch tile decoding, GLEIF, OFAC and EU sanctions screening, and the RSPO mill cross-check.',
      'Wrote the EAS client on viem to issue, revoke and read attestations on Base Sepolia, and registered the Snitch schema.',
      'Implemented the contradiction agent that must cite evidence IDs, and the verification job runner with intake, review and attest endpoints.',
      'Built the watcher that revokes attestations on new evidence, along with the public verification page and the GitHub Actions schedule.',
      'Hardened the backend by closing an SSRF hole in the public verify endpoint, adding fail-closed cron authorization, and checking the attester balance before sending a transaction.',
    ],
    links: [],
  },
  'Levra': {
    screenshot: shot('levra'),
    problem: [
      'Tokenized stocks trade around the clock on Monad, but their price only moves for real while the US market is open. A leveraged position that looks safe on Friday evening can sit far past its liquidation price on Monday morning, and the holder cannot react over the weekend.',
      'Anyone who wants leverage, a short, or a way to lend tokenized stocks has to pick between separate venues and manage that gap alone.',
    ],
    howItWorks: [
      'Levra is a margin account that builds on existing protocols instead of running its own exchange or pool. A MarginRouter opens a long in one transaction: it takes a free Morpho flash loan, adds the user\'s margin, buys the stock token through KyberSwap (Uniswap v4 and Monday Trade), deposits it as collateral in the user\'s own Morpho position, borrows USDC against it, checks the soft limit, and repays the flash loan. A short runs the same flow in reverse.',
      'A RiskManager keeps a soft limit per market that tightens before the US close, on top of Morpho\'s hard liquidation limit. A SessionOracle wraps the Anchored oracle, and keepers post the next market close. Contracts hold no tokens between transactions and are not upgradeable, and closing a position can never be paused.',
    ],
    whatIDid: [
      'Wrote the Solidity contracts: the MarginRouter, RiskManager, SessionOracle, Lens and Liquidator, with Foundry fork tests for long, short, protection and liquidation.',
      'Hardened them with a reentrancy guard on liquidate, an invariant campaign on a mainnet fork, a fuzz suite for the session oracle, and Slither in CI.',
      'Deployed the five markets and the USDC vault to Monad mainnet, then ran the first real long, short and vault deposit there and recorded the transactions.',
      'Added the scripts that grant keeper and poster roles and that close open positions and redeem vault shares on mainnet.',
      'Built the shared package of ABIs, addresses and API schemas that the web app and backend import.',
    ],
    links: [
      { label: 'Docs', url: 'https://github.com/wngstnr-code/levra/blob/main/docs/public/contracts.md' },
      { label: 'Contract', url: 'https://monadscan.com/address/0xa3F19ac30Be34028D9a0CaAcaF00c0b7295Fc2E6' },
    ],
  },
  'Halyard': {
    screenshot: shot('halyard'),
    problem: [
      'People who borrow against bStocks (TSLAB, NVDAB, SPCXB) on Venus keep large safety buffers. Nothing protects them when the US market reopens with a gap, and a liquidation costs 10%.',
      'So borrowers leave most of their borrowing power unused, only to stay safe over the weekend.',
    ],
    howItWorks: [
      'The user sets a policy once: a trigger, a target health, a weekend target, slippage, expiry and which bStocks may be sold. When the US market is about to close for the weekend, or health drops, anyone can call the permissionless protect(user) on HalyardVault.',
      'The vault runs one atomic transaction. A free flash loan from Lista Moolah repays part of the Venus debt, a slice of bStock collateral is redeemed and sold on PancakeSwap, and the flash loan is paid back. A MarketClock contract handles NYSE session math, including DST, holidays and early closes. The contracts are immutable, have no owner and never borrow for a user.',
    ],
    whatIDid: [
      'Wrote HalyardVault and MarketClock in Solidity with Foundry, including unit tests and mainnet fork tests.',
      'Deployed and verified HalyardVault on BSC mainnet, using a deploy script with wiring checks that I also tested on a fork.',
      'Built the static Next.js frontend: landing page, Dashboard, Protect, Simulator and Keeper pages, reading Venus positions straight from chain.',
      'Wrote the open-source keeper script and a Wallet Skill for the Binance Agentic Wallet.',
      'Deployed the app to Vercel and wrote the architecture and decision docs.',
    ],
    links: [],
  },
  'Nokturn': {
    screenshot: shot('nokturn'),
    problem: [
      'Most trading of tokenized equities on Robinhood Chain happens while the underlying market is closed, when there is no official reference price. In the README\'s own Dune data for August 2026, 74.1% of 8.58 million stock token trades landed while NYSE was closed.',
      'Off-hours execution is worse in the tail: at p99, price movement between trades was 8.5 times the open session. Traders get occasionally bad fills and no reference to judge them by.',
    ],
    howItWorks: [
      'A wallet signs an intent through Permit2 and pays no gas. A coordinator API collects intents for one batch window, 10 seconds while NYSE is open and up to 60 seconds on weekends. A solver nets buyers against sellers at one clearing price and routes only the residual to Uniswap V3. An immutable Settlement contract checks limits, the price band and the oracle, pays out, and emits the result next to the venue baseline computed from pool state.',
      'If a batch cannot beat that baseline, it settles at the venue price and charges no fee. The price source follows the session: Chainlink feeds normally, and a 30 minute pool TWAP with a 1,500 bps drift cap on weekends, when the feeds freeze. Solvers post a 500 USDG bond.',
    ],
    whatIDid: [
      'Wrote and tested the Solidity settlement contracts, with fuzz, invariant and mainnet fork tests.',
      'Added Echidna campaigns, Halmos proofs and a mutation runner to check the clearing and rounding math.',
      'Wrote the deployment scripts and ran the testnet rehearsals before the mainnet deployment on Robinhood Chain.',
      'Added emergency stops, on-chain exposure cap ceilings and a governed solver bond.',
      'Helped build the landing page and polish the app.',
    ],
    links: [
      { label: 'Demo video', url: 'https://drive.google.com/file/d/17XZ65qgqnpxXPSbI9Xrq3-qwA0wVzCPU/view?usp=sharing' },
      { label: 'Technical report', url: 'https://drive.google.com/drive/folders/11-DkCsKXMJsj-1Jb4owT-TWUeg_9kd0Y?usp=drive_link' },
      { label: 'Contract', url: 'https://robinhoodchain.blockscout.com/address/0x92075BaA431Cb3A4CeaD3F6E676d26F6c0bCb934' },
    ],
  },
  'Reckonz': {
    screenshot: shot('reckonz'),
    problem: [
      'Tokenized equities now exist on X Layer, but the pools behind them are thin and can change by multiples within a week. Allocation tools still show a clean pie chart, take the full amount and hand the difference to the user as slippage.',
      'Agents that trade for a user make it worse. A session key is bounded by where funds may go and how much, but not by whether the price can be defended or whether the depth is really there. And afterwards, the system that made the trade usually writes its own report.',
    ],
    howItWorks: [
      'Reckonz sizes each leg against live Uniswap V3 depth and executes only what the pools can take inside the user\'s impact limit. A FairValueOracle publishes a value, a band and a gap-risk score, or refuses to publish when it cannot defend a number. It withholds and never corrects. The server returns an inert plan, and the user\'s wallet signs a Permit2 authorisation scoped to one token, a capped amount and twenty minutes.',
      'An Executor contract pulls funds, swaps, settles and records a receipt in one transaction, and asserts it holds nothing on return. PolicyGuard reverts the same transaction if a bound breaks. ReceiptRegistry stores history the agent cannot author, and each fill links to an evidence hash that anyone can re-derive.',
    ],
    whatIDid: [
      'Started the project and built its core: Uniswap V3 math in BigInt, a multi-tick pool simulation, and a planner that searches capacity and slices orders across a basket.',
      'Wrote and deployed the Solidity contracts: FairValueOracle, ReceiptRegistry, ExitTriggers, PolicyGuard and the Executor that routes through Permit2, later adding sell support and a fix so users can always exit a position.',
      'Built the fair-value oracle, with its value, confidence band and gap risk, and the backend around it: the publisher, the drift sampler, the evidence archive and a health endpoint that returns 503 when no fill can succeed.',
      'Added the track record derived from settled fills and the mandate tooling, with tests pinned to chain state.',
      'Moved the console into the browser, so users can fill and exit straight from the page, and confirmed it with real fills on mainnet.',
    ],
    links: [],
  },
  'Dayzro': {
    screenshot: shot('dayzro'),
    problem: [
      'Small suppliers often sell on invoice terms. They deliver the goods, then wait 30, 60 or 90 days for the buyer to pay. Their cash is stuck in a document that only they and the buyer can see.',
      'Selling that invoice early means finding a financier, trusting a paper claim and paying whatever discount is offered. Nothing is shared between deals, so the buyer\'s record of paying on time does not travel with them.',
    ],
    howItWorks: [
      'A supplier issues an invoice in the DayzroRegistry contract on Arc. The buyer accepts it onchain with an EIP-712 signature (ERC-1271 for contract wallets). Once accepted, the invoice is an ERC-721 receivable, and DayzroRenderer draws its image as an onchain SVG.',
      'The supplier can sell the receivable to a DayzroFacility, where a financier has set a discount APR, a maximum tenor and per-buyer caps. The price is computed onchain and the supplier gets USDC in the same transaction. At maturity the buyer pays the contract and the money goes to the current holder. Each payment adds to the buyer\'s onchain record. There is no backend, only the contracts and a static frontend.',
    ],
    whatIDid: [
      'Built the Next.js frontend: landing page, app shell, brand tokens, logo and footer.',
      'Built the invoice flow, with pages for creating an invoice and for each role to act on one (supplier, buyer, financier).',
      'Added the finance page for opening and managing facilities, the invoice list for an account, and the buyer profile with its payment record and guarantee.',
      'Wrote the wallet picker, contract ABIs and config, and a same-origin RPC relay so the app reads Arc through our own origin.',
      'Wrote the unit, fuzz, invariant and Arc mainnet fork tests, the deploy script, and ran the mainnet deployment.',
    ],
    links: [
      { label: 'Demo video', url: 'https://youtu.be/eUjfSbaLfh8' },
      { label: 'Contract', url: 'https://explorer.arc.io/address/0x39cb24C0BacF217F20Db0D83650482B535dB1997' },
    ],
  },
  'Corolary': {
    screenshot: shot('corolary'),
    problem: [
      'DeFi asks for 150% to 200% collateral from everyone. A borrower who repaid 40 Aave loans over two years is treated the same as a wallet created five minutes ago.',
      'That history exists, but it is locked on another chain and cannot be proven where the borrower now stands. So reputation has no economic value.',
    ],
    howItWorks: [
      'A watcher follows Borrow, Repay and Liquidation events on Aave V3, SparkLend, Morpho Blue and Compound V3 on Ethereum mainnet. Once the block is attested by the Attestcoin Protocol, proofs are bought, batched up to 10 transactions, and submitted to FactRegistry on Creditcoin, which verifies them through the block prover precompile 0x0FD2. It also checks that the Ethereum transaction succeeded and came from a registered protocol address.',
      'CreditGraph turns the stored facts into a score from 0 to 1000, and every component points to specific facts. EfficiencyMarket uses the score tier to set the collateral ratio, from 150% down to 110% at a score of 800 or more. Loans stay over-collateralized. The deployment is on Creditcoin CC3 Testnet, and the market tokens there are testnet tokens.',
    ],
    whatIDid: [
      'Built the indexer that records proven facts, including batch splitting on HTTP 413, a dry-run through the read-only verify precompile, and a requeue command for failed events.',
      'Added API endpoints for indexer status and the running commit SHA.',
      'Built the animated landing page and web app polish with Next.js, GSAP and Lenis.',
      'Wrote the demo video script and the sixteen-slide pitch deck.',
    ],
    links: [
      { label: 'Contracts', url: 'https://creditcoin-testnet.blockscout.com/address/0xF7283aDefb2801db75160A49dA2F7E5e8fDc36c5' },
    ],
  },
  'Cachet': {
    screenshot: shot('cachet'),
    problem: [
      'Digital work is easy to copy. A certificate of authenticity for it is usually just words. When the claim turns out to be wrong, nobody pays.',
      'The risk falls on the buyer, who has no way to check what a seller\'s claim is worth. AI agents that buy or license work have the same problem, and no human to ask.',
    ],
    howItWorks: [
      'A creator registers a work with the Cachet gateway. An engine checks it against the registry with a four-hash perceptual ensemble and returns a first-seen verdict. If it is original, minting locks a fraud bond and a premium in the vault and issues an ERC-721 certificate on X Layer. Coverage starts only after an onchain waiting period. The certificate carries the guarantee, so when the work is sold the coverage moves with it.',
      'Anyone can challenge a certificate by posting a bond and evidence. A resolver rules after a public liveness window. If the challenge is upheld, the certificate is revoked and the vault pays the current holder. If not, the challenger\'s bond is slashed. AI agents use Cachet through an x402 pay-per-call API and an MCP server. The cert page is a static site that reads the chain directly.',
    ],
    whatIDid: [
      'Wrote and hardened the Solidity contracts, closing two fund-drain gaps found in a cross-contract audit and adding parameter floors, set-once wiring and a cap on declared value.',
      'Fixed the coverage and bond gaps found before launch, so coverage is valued when a challenge opens and the challenge bond is earmarked.',
      'Deployed the core contracts to X Layer testnet and handed the ABIs and addresses to the backend side.',
      'Wrote the DemoFlow scripts that play a full mint, sale, challenge, ruling and payout on-chain, plus the resolver runbook.',
      'Built the public certificate page, which reads the chain directly and shows the artwork from an on-chain tokenURI, and wrote the submission README.',
    ],
    links: [
      { label: 'OKX.AI listing', url: 'https://www.okx.ai/agents/7530' },
      { label: 'Launch post', url: 'https://x.com/_halomsk/status/2081790095443796170' },
    ],
  },
  'SealedFi': {
    screenshot: shot('sealedfi'),
    problem: [
      'A strategist who runs a rule-based strategy on-chain usually has to publish it. Anyone can read the rules, thresholds and periods and copy them. Keeping the rules private means asking followers to trust the strategist\'s word.',
      'Followers who put money in have no contract-level limit on what the strategist can do with it. They rely on a promise about risk.',
    ],
    howItWorks: [
      'The strategist sets immutable guardrails and writes a rule/v2 strategy for FXRP. The browser encrypts it to the active machine key registered in Flare\'s TEE manager. A public keeper asks the Flare Compute Extension to evaluate it. The extension reads FTSO prices and vault state, and signs an order only if the sealed rule matches. The keeper cannot choose the signal or withdraw funds.',
      'Anyone can relay the signed order to SealedVault on Coston2. The vault checks the machine signature, replay protection, halt state, asset pair, order size, cooldown and FTSO-referenced slippage before it trades. Followers hold vault shares, and the strategist must co-invest in proportion. Guardrails freeze after the first deposit. The README states that the strategy is sealed, but orders are public.',
    ],
    whatIDid: [
      'Set up the project on Coston2: scaffolded the contracts, the Flare Compute Extension forked from fce-sign, and the frontend, with CI.',
      'Built the Next.js frontend, including the landing page and the app on separate domains, the vault list and detail pages with an NAV chart, and the create-vault and seal flow.',
      'Built the Check the Seal page with on-chain machine facts, and the follower views: positions, an honest withdraw screen, a buy-and-hold benchmark on the NAV chart and the strategist co-investment view.',
      'Implemented the strategy recovery after a TEE key rotation in the contracts and UI, and the performance fee with a high-water mark.',
      'Banned a stale TEE machine and added guards so it cannot recur, ran the live Coston2 deployment checks, and added frontend tests to CI.',
    ],
    links: [
      { label: 'Demo video', url: 'https://youtu.be/dqRv75noWgo' },
    ],
  },
  'Tanur': {
    screenshot: shot('tanur'),
    problem: [
      'Indonesia produces about half of the world\'s nickel, but the revenue from it is off-chain and closed to retail investors. You cannot buy a $100 stake in a nickel operation\'s revenue, and most Indonesians cannot hold a claim on their own country\'s main commodity.',
      'Tokenized real-world assets also tend to mean trusting the operator. Production numbers, yield math and compliance sit in a black box.',
    ],
    howItWorks: [
      'Tanur issues TANUR, a Stellar asset exposed through a Soroban SAC, as a royalty claim on gross nickel revenue. An oracle agent in Python reads LME, HPM (ESDM) and Antam data, cross-checks them, and runs a deterministic plausibility gate and then a Gemini reasoning gate. If both pass, it records the epoch in the TanurVault contract, which mints TANUR in the same transaction.',
      'A settlement keeper computes each epoch\'s royalty from on-chain data and builds pro-rata Merkle entitlements for KYC-verified holders. It funds the TanurYield contract with USDC. Holders claim with a Merkle proof, and the claim checks KYC in the Vault. KYC is an AUTH_REQUIRED trustline. Investors buy TANUR with USDC on the SDEX, and can withdraw to fiat through a SEP-24 anchor. It runs on Stellar testnet.',
    ],
    whatIDid: [
      'Wrote the Soroban contracts TanurVault and TanurYield, including the move to Merkle-based claims and the 7-decimal TANUR mint.',
      'Built the oracle agent\'s plausibility gate and Gemini veto, and the settlement keeper that settles epochs and reprices the SDEX offer from real cash flow.',
      'Set up the reproducible-build CI for the contracts and the scheduled agent runs.',
      'Built the Next.js frontend with the investor dashboard, KYC, buy, claim and anchor withdraw views, and English and Indonesian translations.',
      'Designed the landing page, including the on-chain proof carousel, the FAQ section and the Tanur brand look.',
    ],
    links: [
      { label: 'Demo video', url: 'https://youtu.be/9o0gYBITld0' },
      { label: 'Contract', url: 'https://stellar.expert/explorer/testnet/contract/CAAQKZFA6SLEGO6NIEFTATWSCS4VP464NA4BJJZFX53LQVUKDANMG2L7' },
    ],
  },
  'Traffic Volume Prediction': {
    problem: [
      'Traffic volume on a busy highway changes with the hour, the day of week, the month, the weather and holidays. Predicting it is a standard regression task, and simple models are easier to explain than complex ones.',
      'This project asks a narrow question: for Interstate 94 between Minneapolis and St Paul, how many vehicles pass per hour given the time, the weather and holidays?',
    ],
    howItWorks: [
      'The data is the UCI Metro Interstate Traffic Volume set, 48,204 hourly rows from 2012 to 2018, loaded with ucimlrepo in a Colab notebook. I cleaned bad temperature values, extracted hour, day of week and month, one-hot encoded the categories (68 features after encoding) and standardized the features.',
      'The regressor is written by hand instead of using scikit-learn. A function computes the Euclidean distance, another finds the k nearest training rows by sorting, and the prediction is an inverse-distance weighted average of their traffic volumes. I tuned k over 1 to 15 and chose k=3. The README reports a mean absolute error of about 500 vehicles per hour and an RMSE of about 750, with a 5-fold cross validation range of 450 to 600.',
    ],
    whatIDid: [
      'Prepared the data: cleaned anomalies, extracted time features, one-hot encoded categories and standardized the features.',
      'Explored the data to see how hour, day, month and weather relate to traffic volume.',
      'Implemented the Euclidean distance, nearest neighbor search and inverse-distance weighting from scratch in NumPy.',
      'Tuned k, evaluated with MAE, RMSE and 5-fold cross validation, and tested the pipeline on October 2018 data held outside the training set.',
      'Documented the method, results and limitations in the README.',
    ],
    links: [],
  },
  'Laporin Aja!': {
    screenshot: shot('laporinaja'),
    problem: [
      'Complaints about local public services in Indonesia are hard to file and hard to follow. A citizen often has to know which agency to approach and gets no clear way to see what happened to the report afterwards.',
      'Laporin Aja! is a public complaint platform for Indonesian citizens. It gives them one place to file a report, track it with a code and back reports from other people.',
    ],
    howItWorks: [
      'Laporin Aja! is a single-page React 19 app built with Vite, React Router, and Tailwind CSS, deployed on Vercel. A citizen fills in a form with a title, a description, and a location chosen step by step from province, city and district. They pick the agency the report is meant for, for example the regional police or the local government, and can attach a PNG, JPG or PDF as evidence.',
      'Each report can be followed on a tracking page by entering a report code, and reports can be filed without logging in. Other citizens can browse reports and upvote them, which gives the most shared problems more visibility. There are separate login and registration pages for people who want an account.',
    ],
    whatIDid: [
      'Built the landing page and the home page.',
      'Added the page that lets citizens file a report without logging in.',
      'Wrote the report form, including the province, city and district selectors, the target agency choice and file upload fields.',
      'Built the tracking page that finds a report by its code.',
    ],
    links: [],
  },
}
