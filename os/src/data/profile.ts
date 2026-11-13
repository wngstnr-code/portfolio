// All portfolio content lives here. Edit this file to make the OS yours.
// Prose is written twice with t(English, Indonesian); the language is fixed for the page load.
import { t } from '../i18n.ts'

export const profile = {
  name: 'Wangsit Nursyahada',
  role: 'Software Engineer',
  location: 'Indonesia',
  tagline: t('Student by day, builder by night (and during hackathons, both).', 'Mahasiswa di siang hari, builder di malam hari (dan saat hackathon, dua-duanya).'),
  // Shown under the "Welcome" heading in About Me
  intro: t(
    [
      "I'm a fifth-semester Information Engineering student at Universitas Gadjah Mada in Yogyakarta, graduating around 2028. I build full stack and Web3 products, most of them at hackathons, and I'm open to internships, remote roles and freelance work as a software or Web3 engineer.",
    ],
    [
      'Saya mahasiswa semester 5 Teknologi Informasi di Universitas Gadjah Mada, Yogyakarta, dengan perkiraan lulus 2028. Saya membuat produk full stack dan Web3, kebanyakan di hackathon, dan sekarang terbuka untuk internship, kerja remote, dan freelance sebagai software engineer atau Web3 engineer.',
    ],
  ),
  // The "About Me" story, in order
  about: t(
    [
      'I wrote my first lines of code in mid 2024, because I wanted to get into Information Engineering at Universitas Gadjah Mada. I got in, and I have been building things ever since. In my first semester I joined the event team of Open House DTETI UGM, the open house of my department, and a year later I came back to it as a sub coordinator.',
      'My first real competition was GEMASTIK XVIII in 2025, where I represented UGM in Software Development. I built the frontend of Laporin Aja!, a platform where citizens across Indonesia report public problems, track them, and upvote the reports that matter most.',
      'My first hackathon came after that: Monad Blitz Jogja Vol. 1, and it was fully offline. Six hours to build on site, then straight into pitching, with the winners announced the same day. Our team took 1st place with PassChick, a skill-based Web3 arcade game.',
      'That win is what pulled me into Web3 and into hackathons for good, and the pace picked up fast: from April to November 2026 I entered 15 hackathons, up to four in a single month. We kept building PassChick and reached the Top 10 of Celo Proof of Ship, as the 1st ranked project from Indonesia. Tarkam, on-chain prize escrow for grassroots football tournaments, won Overall Winner and the WDK track at the Tether Developers Cup, and Snitch took 3rd place at ChainHack.',
      'Most of my entries went home without a prize, and those taught me the most. A demo a judge can try in two minutes beats ten half-finished features. The problem has to be clear before the tech. And something that really runs on a live network is far more convincing than a slide.',
      'My role kept shifting along the way: frontend on Laporin Aja!, backend on PassChick, full stack on Tarkam, and then deeper and deeper into smart contracts, which is where I spend most of my time now.',
      'Lately I keep coming back to one problem: tokenized stocks. They trade on-chain around the clock, but the real market closes every night and every weekend, and that gap is where people get hurt. Nokturn, Reckonz, Halyard and Levra each take on a different side of it, and Levra went on to win the Privy bounty at Monad Metropolis.',
      'I built my two latest projects on my own. Potluck gives any dApp its on-chain history without an indexer server: the data lives on Portaldot, and the browser checks it against the chain it came from. Ejecto is a memecoin launchpad on NEAR where every coin has an ejection seat, so when a coin dies, its holders all get out together at one fair split. With no teammate to double-check my work, I learned to build the checks myself: a test for every claim, and a way for judges to verify everything without taking my word for it.',
      "I don't know exactly what I'll build next, and I'm fine with that. What I do know is that I want to keep learning from people with more experience and work on products people actually use. If your team needs an engineer for an internship, a remote role or a freelance project, I'd love to hear from you.",
    ],
    [
      'Saya menulis baris kode pertama saya pertengahan 2024, karena ingin masuk Teknologi Informasi di Universitas Gadjah Mada. Saya diterima, dan sejak itu terus membangun berbagai hal. Di semester pertama saya bergabung dengan tim acara Open House DTETI UGM, open house departemen saya, dan setahun kemudian kembali sebagai sub koordinator.',
      'Kompetisi sungguhan pertama saya adalah GEMASTIK XVIII tahun 2025, saat saya mewakili UGM di bidang Pengembangan Perangkat Lunak. Saya membuat frontend Laporin Aja!, platform tempat warga di seluruh Indonesia melaporkan masalah publik, memantaunya, dan memberi upvote pada laporan yang paling penting.',
      'Hackathon pertama saya menyusul setelah itu: Monad Blitz Jogja Vol. 1, dan sepenuhnya offline. Enam jam untuk membangun di lokasi, lalu langsung pitching, dengan pemenang diumumkan di hari yang sama. Tim kami meraih juara 1 dengan PassChick, game arcade Web3 berbasis skill.',
      'Kemenangan itulah yang menarik saya ke Web3 dan ke dunia hackathon untuk seterusnya, dan ritmenya langsung cepat: dari April sampai November 2026 saya ikut 15 hackathon, sampai empat sekaligus dalam satu bulan. Kami terus mengembangkan PassChick dan masuk Top 10 Celo Proof of Ship, sebagai proyek peringkat 1 dari Indonesia. Tarkam, escrow hadiah on-chain untuk turnamen sepak bola akar rumput, menjadi Overall Winner dan pemenang track WDK di Tether Developers Cup, dan Snitch meraih juara 3 di ChainHack.',
      'Sebagian besar proyek saya pulang tanpa hadiah, dan justru dari situ saya paling banyak belajar. Demo yang bisa dicoba juri dalam dua menit lebih berharga daripada sepuluh fitur setengah jadi. Masalahnya harus jelas dulu sebelum teknologinya. Dan sesuatu yang benar-benar jalan di jaringan asli jauh lebih meyakinkan daripada slide.',
      'Peran saya ikut bergeser di sepanjang jalan: frontend di Laporin Aja!, backend di PassChick, full stack di Tarkam, lalu makin dalam ke smart contract, yang sekarang jadi tempat saya menghabiskan sebagian besar waktu.',
      'Belakangan saya terus kembali ke satu masalah: saham tokenisasi. Sahamnya diperdagangkan on-chain nonstop, tapi pasar aslinya tutup setiap malam dan setiap akhir pekan, dan celah itulah yang merugikan orang. Nokturn, Reckonz, Halyard, dan Levra masing-masing menangani sisi yang berbeda, dan Levra akhirnya memenangkan bounty Privy di Monad Metropolis.',
      'Dua proyek terakhir saya kerjakan sendirian. Potluck memberi dApp apa pun riwayat on-chain-nya tanpa server indexer: datanya disimpan di Portaldot, dan browser memeriksanya langsung ke chain asalnya. Ejecto adalah launchpad memecoin di NEAR yang tiap koinnya punya kursi lontar, jadi saat sebuah koin mati, semua holder-nya keluar bersama dengan pembagian yang adil. Tanpa rekan setim yang mengecek pekerjaan saya, saya belajar membuat pemeriksanya sendiri: tes untuk setiap klaim, dan cara bagi juri untuk memverifikasi semuanya tanpa harus percaya begitu saja pada saya.',
      'Saya belum tahu persis apa yang akan saya bangun berikutnya, dan itu tidak masalah. Yang saya tahu, saya ingin terus belajar dari orang yang lebih berpengalaman dan mengerjakan produk yang benar-benar dipakai orang. Kalau timmu butuh engineer untuk internship, kerja remote, atau proyek freelance, saya senang sekali diajak ngobrol.',
    ],
  ),
  hobbies: t(
    [
    'When I am not coding, you will usually find me doing sports: jogging, badminton, volleyball, whatever is on that day.',
    'Sport is also how I get unstuck. When a bug refuses to move, I go for a run or a game instead of staring at the screen, and I come back with a clearer head.',
    ],
    [
      'Kalau tidak sedang ngoding, biasanya saya sedang olahraga: jogging, bulu tangkis, voli, apa pun yang ada hari itu.',
      'Olahraga juga cara saya keluar dari kebuntuan. Saat sebuah bug tidak mau beres, saya pergi lari atau main alih-alih menatap layar, dan kembali dengan kepala yang lebih jernih.',
    ],
  ),
  // "About This Site" in About Me
  site: t(
    [
    'This portfolio is a tiny Windows 95 style OS called wngstnr, running on a computer in a 3D room. It is always night in there, it is raining outside, and the rain gets quieter as the camera moves in to the screen.',
    'Every window is a small app: the MS-DOS Prompt knows commands about me, the Task Manager shows live stats from my GitHub, and there are Minesweeper, Snake and a guestbook for when you need a break. Take a look around the desk too. There is a trophy, a system design sketch, and a rubber duck that has heard about most of my bugs.',
    ],
    [
      'Portofolio ini adalah OS mungil bergaya Windows 95 bernama wngstnr, yang berjalan di sebuah komputer di ruangan 3D. Di sana selalu malam, di luar sedang hujan, dan suara hujannya makin pelan saat kamera mendekat ke layar.',
      'Setiap jendela adalah aplikasi kecil: MS-DOS Prompt tahu perintah-perintah tentang saya, Task Manager menampilkan statistik langsung dari GitHub saya, dan ada Minesweeper, Snake, dan buku tamu kalau kamu butuh istirahat. Lihat-lihat juga meja kerjanya. Ada piala, sketsa system design, dan bebek karet yang sudah mendengar hampir semua bug saya.',
    ],
  ),
  // Photos in the About Me story. Each one shows right after the paragraph at index `after` in `about`,
  // and figures are numbered in reading order. A hackathon photo would go after 2 (Monad Blitz Jogja).
  storyPhotos: [
    {
      after: 0,
      src: `${import.meta.env.BASE_URL}photo.jpg`,
      width: 800,
      height: 652,
      alt: t('Wangsit seen through Photo Booth on a laptop screen', 'Wangsit terlihat lewat Photo Booth di layar laptop'),
      caption: t('A real photo of me, as seen by my own laptop :)', 'Foto asli saya, sebagaimana dilihat laptop saya sendiri :)'),
    },
  ],
  // Optional photo for "Outside of Code", e.g. `${import.meta.env.BASE_URL}photo-sport.jpg`
  hobbyPhoto: undefined as string | undefined,
  // Taken from the stacks used across github.com/wngstnr-code
  skills: [
    { group: t('Languages', 'Bahasa'), items: ['TypeScript', 'JavaScript', 'Solidity', 'Rust', 'Python', 'Go'] },
    { group: 'Frontend', items: ['Next.js', 'React', 'Tailwind CSS', 'Three.js', 'GSAP'] },
    { group: 'Backend', items: ['Node.js', 'Express', 'Fastify', 'Socket.IO', 'Supabase', 'PostgreSQL', 'Drizzle', 'MongoDB'] },
    { group: 'Web3', items: ['viem', 'wagmi', 'Foundry', 'Reown AppKit'] },
  ],
  email: 'wangsitsada1234@gmail.com',
  // Pinned at the top of the Guestbook
  guestbookWelcome: t(
    "Hi, I'm Wangsit! Thanks for stopping by. Leave a note, a link to your own work, or just say hi. I read every message and reply when I can.",
    'Hai, saya Wangsit! Terima kasih sudah mampir. Tinggalkan pesan, link ke karyamu sendiri, atau sekadar sapa. Saya baca semua pesan dan membalas kalau sempat.',
  ),
  // Shown in the Contact window, with a live clock in this time zone
  city: 'Yogyakarta, Indonesia',
  timeZone: 'Asia/Jakarta',
  timeZoneLabel: 'WIB, UTC+7',
  // What the Contact window says I am open to
  contactIntro: t(
    [
    "I'm open to internships, freelance projects and remote work. If you have one of those, or you just want to talk about an idea or build something together, I would love to hear from you.",
    'Email is the fastest way to reach me. Send a message below and it lands straight in my inbox, or copy my address and use whatever you like.',
    ],
    [
      'Saya terbuka untuk magang, proyek freelance, dan kerja remote. Kalau kamu punya salah satunya, atau sekadar ingin ngobrol soal ide atau membangun sesuatu bersama, saya senang sekali mendengarnya.',
      'Email adalah cara tercepat untuk menghubungi saya. Kirim pesan di bawah dan langsung masuk ke inbox saya, atau salin alamat saya dan pakai cara apa pun yang kamu suka.',
    ],
  ),
  links: [
    { label: 'GitHub', url: 'https://github.com/wngstnr-code' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/wangsitnursyahada' },
    { label: 'X / Twitter', url: 'https://x.com/Dudung_gg' },
  ],
  resumeUrl: `${import.meta.env.BASE_URL}${t('CV_Wangsit_Nursyahada_EN.pdf', 'CV_Wangsit_Nursyahada_ID.pdf')}`,
}

export type Project = {
  name: string
  role: string
  logo: string
  date: string
  summary: string
  stack: string[]
  // One short line about the project, shown in the hackathon timeline
  tagline: string
  // Chains the project was deployed to (mainnet or testnet), listed in Experience
  chains?: string[]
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
    name: 'Ejecto',
    tagline: t('Memecoins on NEAR with an ejection seat', 'Memecoin di NEAR dengan kursi lontar'),
    chains: ['NEAR'],
    topic: 'Community apps',
    role: 'Full Stack Engineer',
    logo: logo('ejecto.svg'),
    date: 'Nov 2026',
    event: 'NEAR Hackathon 2026 (Memecoins With Mechanics track)',
    summary: t(
      'A memecoin launchpad on NEAR where every coin has an ejection seat. Each coin is a keyless Rust contract that fills a fund from its own trades. When the coin dies, anyone can press EJECT and every holder claims one fair split, with the fund paying the most loyal. A Mayday lets the crew buy a dying coin back to life together, and nobody loses a cent if the rescue fails.',
      'Launchpad memecoin di NEAR yang tiap koinnya punya kursi lontar. Setiap koin adalah contract Rust tanpa key yang mengisi dananya sendiri dari setiap trade. Saat koinnya mati, siapa pun bisa menekan EJECT dan setiap holder mengklaim pembagian yang adil, dengan dana yang membayar holder paling setia. Lewat Mayday, crew bisa membeli koin yang sekarat bersama-sama sampai hidup lagi, dan tidak ada yang rugi sepeser pun kalau penyelamatannya gagal.',
    ),
    stack: ['Rust (NEAR)', 'TypeScript', 'Next.js', 'React Three Fiber', 'Tailwind CSS', 'NEAR Connect'],
    url: 'https://ejecto.vercel.app',
    repo: gh('ejecto'),
  },
  {
    name: 'Potluck',
    tagline: t('Verifiable dApp history with no indexer server', 'Riwayat dApp yang bisa diverifikasi tanpa server indexer'),
    chains: ['Portaldot'],
    topic: 'Proof & trust',
    role: 'Full Stack Engineer',
    logo: logo('potluck.svg'),
    date: 'Oct 2026',
    event: 'Portaldot Hacker House 2026 (Modular Cloud & Middleware track)',
    summary: t(
      'On-chain history for any dApp, with no indexer server. Publishers store compact index chunks on Portaldot, and the browser loads only the chunks it needs and checks every row and every balance against the chain the data came from, so a lying publisher gets caught.',
      'Riwayat on-chain untuk dApp apa pun, tanpa server indexer. Publisher menyimpan chunk index yang ringkas di Portaldot, lalu browser hanya memuat chunk yang dibutuhkan dan mengecek setiap baris dan setiap saldo langsung ke chain asal datanya, sehingga publisher yang berbohong pasti ketahuan.',
    ),
    stack: ['Solidity (pallet-revive)', 'TypeScript', 'React', 'Polkadot.js', 'Foundry', 'Next.js'],
    url: 'https://wngstnr-code.github.io/potluck/',
    repo: gh('potluck'),
  },
  {
    name: 'Tarkam',
    tagline: t('Prize escrow for grassroots football tournaments', 'Escrow hadiah untuk turnamen sepak bola akar rumput'),
    chains: ['Ethereum'],
    topic: 'Community apps',
    role: 'Full Stack Engineer',
    logo: logo('tarkam.png'),
    date: 'Jul 2026',
    event: 'Tether Developers Cup 2026',
    awards: [t('Overall Winner', 'Juara Umum'), t('WDK Track Winner', 'Pemenang Track WDK')],
    summary: t(
      'On-chain prize escrow for grassroots football tournaments in Indonesia. Entry fees and prizes move in USDT through self-custodial Tether WDK wallets, and an escrow contract makes sure organizers can never run off with the prize pot. Anyone can verify the pot on a public page, no account needed.',
      'Escrow hadiah on-chain untuk turnamen sepak bola akar rumput di Indonesia. Biaya pendaftaran dan hadiah berpindah dalam USDT lewat wallet Tether WDK yang self-custodial, dan contract escrow memastikan panitia tidak bisa kabur membawa uang hadiah. Siapa pun bisa memverifikasi total hadiah di halaman publik, tanpa perlu akun.',
    ),
    stack: ['Next.js', 'Tether WDK', 'Solidity', 'ethers', 'Zustand'],
    url: 'https://tarkam.vercel.app',
    repo: gh('tarkam'),
  },
  {
    name: 'PassChick',
    tagline: t('A skill-based Web3 arcade game', 'Game arcade Web3 berbasis skill'),
    chains: ['Celo'],
    topic: 'Community apps',
    role: 'Backend Engineer',
    logo: logo('passchick.png'),
    date: 'Apr 2026',
    event: 'Monad Blitz Jogja · Celo Proof of Ship',
    awards: [
      t('1st Place, Monad Blitz Jogja', 'Juara 1, Monad Blitz Jogja'),
      t('Top 10, Celo Proof of Ship (May), 1st ranked project from Indonesia', 'Top 10, Celo Proof of Ship (Mei), proyek peringkat 1 dari Indonesia'),
    ],
    summary: t(
      'A skill-based Web3 arcade game: log in with your wallet, play in real time, climb the leaderboard, and get rewards settled on-chain.',
      'Game arcade Web3 berbasis skill: login dengan wallet, main secara real time, naik di leaderboard, dan hadiahnya diselesaikan on-chain.',
    ),
    stack: ['Next.js', 'Three.js', 'Socket.IO', 'Express', 'Supabase', 'Solidity', 'wagmi'],
    url: 'https://passchick.xyz',
    repo: gh('PassChick'),
  },
  {
    name: 'Snitch',
    tagline: t('EUDR compliance attestations that revoke themselves', 'Atestasi kepatuhan EUDR yang bisa mencabut dirinya sendiri'),
    chains: ['Base'],
    topic: 'Proof & trust',
    role: 'Backend & Smart Contract Engineer',
    logo: logo('snitch.svg'),
    date: 'Aug 2026',
    event: 'ChainHack 2026 by CCACC',
    awards: [t('3rd Place', 'Juara 3')],
    summary: t(
      'Living compliance attestations for the EU deforestation regulation (EUDR). An AI agent checks exporter claims against satellite deforestation alerts, a human signs off, and the resulting attestation on Base revokes itself when new evidence contradicts it.',
      'Atestasi kepatuhan yang hidup untuk regulasi deforestasi Uni Eropa (EUDR). Agen AI memeriksa klaim eksportir terhadap peringatan deforestasi satelit, manusia menyetujuinya, dan atestasi di Base yang dihasilkan akan mencabut dirinya sendiri begitu ada bukti baru yang bertentangan.',
    ),
    stack: ['Next.js', 'Vercel AI SDK', 'EAS', 'Base', 'Drizzle', 'viem'],
    url: 'https://snitch-lyart.vercel.app',
    repo: gh('snitch'),
  },
  {
    name: 'Levra',
    tagline: t('A margin account for tokenized stocks on Monad', 'Margin account untuk saham tokenisasi di Monad'),
    chains: ['Monad'],
    topic: 'Tokenized stocks',
    role: 'Smart Contract Engineer',
    logo: logo('levra.svg'),
    date: 'Oct 2026',
    event: 'Monad Metropolis (Onchain Finance & Trading track)',
    awards: [t('Privy Bounty Winner', 'Pemenang Bounty Privy')],
    summary: t(
      'A margin account for tokenized stocks on Monad: go long with leverage, short, or lend for interest from one account. Each trade opens in one transaction with a Morpho flash loan and a KyberSwap route, positions stay in the user\'s own Morpho account, and risk limits tighten before the US market closes so a weekend gap does not catch anyone off guard.',
      'Margin account untuk saham tokenisasi di Monad: ambil posisi long dengan leverage, short, atau pinjamkan untuk mendapat bunga dari satu akun. Setiap trade dibuka dalam satu transaksi dengan flash loan Morpho dan rute KyberSwap, posisi tetap berada di akun Morpho milik pengguna sendiri, dan batas risiko diperketat sebelum pasar AS tutup agar gap akhir pekan tidak membuat siapa pun kaget.',
    ),
    stack: ['Solidity', 'Foundry', 'Morpho', 'Next.js', 'Privy', 'wagmi', 'Hono'],
    url: 'https://levra-mon.vercel.app',
    repo: gh('levra'),
  },
  {
    name: 'Halyard',
    tagline: t('Weekend-safe loans against tokenized stocks', 'Pinjaman berjaminan saham tokenisasi yang aman di akhir pekan'),
    chains: ['BNB Chain'],
    topic: 'Tokenized stocks',
    role: 'Full Stack Engineer',
    logo: logo('halyard.svg'),
    date: 'Oct 2026',
    event: 'BNB Hack: Tokenized Stocks Edition',
    summary: t(
      'Borrow more against tokenized stocks on BNB Chain, safely. Halyard de-risks bStock loans on Venus before the US market closes for the weekend or when health gets low, using a flash loan, a PancakeSwap sale and a repay in one atomic transaction, so a weekend gap costs a few dollars instead of a 10% liquidation.',
      'Pinjam lebih banyak dengan jaminan saham tokenisasi di BNB Chain, dengan aman. Halyard menurunkan risiko pinjaman bStock di Venus sebelum pasar AS tutup untuk akhir pekan atau saat health factor menipis, memakai flash loan, penjualan lewat PancakeSwap, dan pelunasan dalam satu transaksi atomik, sehingga gap akhir pekan hanya memakan beberapa dolar, bukan likuidasi 10%.',
    ),
    stack: ['Solidity', 'Foundry', 'Next.js', 'wagmi', 'viem', 'Chakra UI'],
    url: 'https://halyard-bnb.vercel.app',
    repo: gh('halyard'),
  },
  {
    name: 'Nokturn',
    tagline: t('Batch-auction settlement for tokenized equities', 'Settlement batch auction untuk ekuitas tokenisasi'),
    chains: ['Robinhood Chain'],
    topic: 'Tokenized stocks',
    role: 'Smart Contract Engineer',
    logo: logo('nokturn.svg'),
    date: 'Sep 2026',
    event: 'Arbitrum Open House Singapore Buildathon',
    summary: t(
      'Intent-based settlement for tokenized equities on Robinhood Chain. Orders clear in batch auctions at session boundaries, and every execution is published next to a venue baseline so users can see the price they actually got.',
      'Settlement berbasis intent untuk ekuitas tokenisasi di Robinhood Chain. Order diselesaikan dalam batch auction di pergantian sesi, dan setiap eksekusi dipublikasikan di samping baseline venue sehingga pengguna bisa melihat harga yang benar-benar mereka dapat.',
    ),
    stack: ['Next.js', 'Fastify', 'Solidity', 'Rust (Stylus)', 'wagmi', 'Three.js'],
    url: 'https://nokturn-cyan.vercel.app',
    repo: gh('nokturn'),
  },
  {
    name: 'Dayzro',
    tagline: t('Accepted invoices as on-chain receivables', 'Invoice yang sudah diterima jadi piutang on-chain'),
    chains: ['Arc'],
    topic: 'Real-world assets',
    role: 'Full Stack Engineer',
    logo: logo('dayzro.svg'),
    date: 'Sep 2026',
    event: 'Arc Microgrants',
    summary: t(
      'Get paid on day zero. Buyer-accepted invoices become transferable on-chain receivables on Arc, so businesses can sell them instead of waiting weeks for payment.',
      'Dibayar di hari pertama. Invoice yang sudah diterima pembeli menjadi piutang on-chain yang bisa dipindahtangankan di Arc, sehingga bisnis bisa menjualnya alih-alih menunggu berminggu-minggu untuk dibayar.',
    ),
    stack: ['Next.js', 'Solidity', 'Foundry', 'wagmi', 'GSAP', 'Three.js'],
    url: 'https://dayzro.vercel.app',
    repo: gh('dayzro'),
  },
  {
    name: 'Reckonz',
    tagline: t('Fair-value pricing and execution for tokenized equities', 'Harga wajar dan eksekusi untuk ekuitas tokenisasi'),
    chains: ['X Layer'],
    topic: 'Tokenized stocks',
    role: 'Backend & Smart Contract Engineer',
    logo: logo('reckonz.svg'),
    date: 'Aug 2026',
    event: 'X Layer AI Season Hackathon (AI-RWA track)',
    summary: t(
      'Non-custodial execution and risk tooling for tokenized equities on X Layer: a fair-value oracle that withholds a price rather than guessing, capacity-aware execution planning, and fills bounded on-chain by Permit2 and a policy guard.',
      'Tooling eksekusi dan risiko non-custodial untuk ekuitas tokenisasi di X Layer: oracle fair-value yang menahan harga daripada menebak, perencanaan eksekusi yang sadar kapasitas, dan fill yang dibatasi on-chain oleh Permit2 dan policy guard.',
    ),
    stack: ['Next.js', 'Solidity', 'Foundry', 'viem', 'Uniswap v3', 'Gemini API'],
    url: 'https://reckonz.xyz',
    repo: gh('reckonz'),
  },
  {
    name: 'Corolary',
    tagline: t('Portable on-chain credit history', 'Riwayat kredit on-chain yang portabel'),
    chains: ['Creditcoin', 'Ethereum'],
    topic: 'Proof & trust',
    role: 'Backend & Smart Contract Engineer',
    logo: logo('corolary.svg'),
    date: 'Aug 2026',
    event: 'BUIDL CTC 2026 Fall',
    summary: t(
      'Portable on-chain credit history. Corolary proves real Aave repayments on Ethereum mainnet through the Attestcoin Protocol, turns them into a credit score on Creditcoin, and lets borrowers with a proven track record lock less collateral (150% down to 110%).',
      'Riwayat kredit on-chain yang portabel. Corolary membuktikan pelunasan Aave yang nyata di Ethereum mainnet lewat Attestcoin Protocol, mengubahnya menjadi skor kredit di Creditcoin, dan membuat peminjam dengan rekam jejak terbukti mengunci lebih sedikit jaminan (150% turun ke 110%).',
    ),
    stack: ['Next.js', 'Solidity', 'Foundry', 'Hono', 'PostgreSQL', 'wagmi', 'GSAP'],
    url: 'https://corolary.vercel.app',
    repo: 'https://github.com/Nabil-Aufa/Corolary',
  },
  {
    name: 'Cachet',
    tagline: t('Collateral-backed originality certificates', 'Sertifikat orisinalitas berjaminan'),
    chains: ['X Layer'],
    topic: 'Proof & trust',
    role: 'Backend & Frontend Engineer',
    logo: logo('cachet.svg'),
    date: 'Jul 2026',
    event: 'OKX.AI Genesis Hackathon',
    summary: t(
      'Collateralized "first-seen" certificates for digital work. Creators mint a certificate backed by real collateral; if the work turns out to be a copy, the current holder gets paid. AI agents use it through a pay-per-call x402 API, live on X Layer mainnet.',
      "Sertifikat \"first-seen\" berjaminan untuk karya digital. Kreator mencetak sertifikat yang didukung jaminan nyata; kalau karyanya ternyata tiruan, pemegang saat ini yang dibayar. Agen AI memakainya lewat API x402 bayar-per-panggilan, live di X Layer mainnet.",
    ),
    stack: ['Solidity', 'Fastify', 'x402', 'MCP', 'viem', 'Python'],
    url: 'https://cachetprotocol.vercel.app',
    repo: gh('cachet'),
  },
  {
    name: 'SealedFi',
    tagline: t('Sealed trading strategies with on-chain guardrails', 'Strategi trading tersegel dengan batasan on-chain'),
    chains: ['Flare'],
    topic: 'Proof & trust',
    role: 'Backend & Frontend Engineer',
    logo: logo('sealedfi.svg'),
    date: 'Jul 2026',
    event: 'Flare Summer Signal',
    summary: t(
      'Proof of Alpha: on-chain asset management on Flare. Trading strategies stay sealed inside a trusted execution environment, NAV comes from the FTSO oracle, and risk guardrails are enforced on-chain.',
      'Proof of Alpha: manajemen aset on-chain di Flare. Strategi trading tetap tersegel di dalam trusted execution environment, NAV berasal dari oracle FTSO, dan batasan risiko ditegakkan on-chain.',
    ),
    stack: ['Solidity', 'Go', 'Next.js', 'wagmi', 'Flare TEE'],
    url: 'https://sealedfi.xyz',
    repo: gh('SealedFi'),
  },
  {
    name: 'Tanur',
    tagline: t('Tokenized Indonesian nickel revenue', 'Pendapatan nikel Indonesia yang ditokenisasi'),
    chains: ['Stellar'],
    topic: 'Real-world assets',
    role: 'Full Stack Engineer',
    logo: logo('tanur.svg'),
    date: 'Jul 2026',
    event: 'APAC Stellar Hackathon 2026',
    summary: t(
      "Tokenized Indonesian nickel revenue on Stellar. Investors buy a fractional, yield-bearing claim on real nickel production and earn USDC, with an AI oracle that rejects bad data before it reaches the chain.",
      'Pendapatan nikel Indonesia yang ditokenisasi di Stellar. Investor membeli klaim pecahan yang menghasilkan yield atas produksi nikel nyata dan mendapat USDC, dengan oracle AI yang menolak data buruk sebelum sampai ke chain.',
    ),
    stack: ['Rust (Soroban)', 'Stellar', 'TypeScript', 'Python'],
    url: 'https://tanur.app',
    repo: gh('Tanur'),
  },
  {
    name: 'Traffic Volume Prediction',
    tagline: t('Weighted KNN traffic prediction, written from scratch', 'Prediksi lalu lintas dengan Weighted KNN, ditulis dari nol'),
    topic: 'Machine learning',
    role: 'Machine Learning Engineer',
    logo: logo('traffic-knn.svg'),
    date: 'Mar 2026',
    summary: t(
      'Predicting hourly traffic on Interstate 94 (Minneapolis-St Paul) with a Weighted K-Nearest Neighbors regressor implemented from scratch. Covers data cleaning, exploratory analysis of time and weather effects, and model tuning on 48k rows of real traffic data.',
      'Memprediksi lalu lintas per jam di Interstate 94 (Minneapolis-St Paul) dengan regressor Weighted K-Nearest Neighbors yang diimplementasikan dari nol. Mencakup pembersihan data, analisis eksploratori pengaruh waktu dan cuaca, dan tuning model pada 48 ribu baris data lalu lintas nyata.',
    ),
    stack: ['Python', 'Jupyter', 'NumPy', 'pandas', 'Matplotlib', 'Seaborn'],
    repo: gh('Traffic_Volume_Prediction_WeightedKNN'),
  },
  {
    name: 'Laporin Aja!',
    tagline: t('A public complaint platform for Indonesian citizens', 'Platform pengaduan publik untuk warga Indonesia'),
    topic: 'Community apps',
    role: 'Frontend Engineer',
    logo: logo('laporinaja.png'),
    date: 'Aug 2025',
    event: 'GEMASTIK XVIII 2025 (Software Development)',
    summary: t(
      'A public complaint platform for citizens across Indonesia. People can report problems like broken street lights, polluted rivers or crime through the website or WhatsApp, track the status of each report, and upvote reports from others so the most urgent issues rise to the top.',
      'Platform pengaduan publik untuk warga di seluruh Indonesia. Orang bisa melaporkan masalah seperti lampu jalan rusak, sungai tercemar, atau kejahatan lewat website atau WhatsApp, memantau status tiap laporan, dan memberi upvote pada laporan orang lain agar isu paling mendesak naik ke atas.',
    ),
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
    title: t('Sub Coordinator of Event', 'Sub Koordinator Acara'),
    period: 'Oct – Nov 2025',
    about: t(
      'Open House DTETI is the open house of my department at UGM, run by its student association KMTETI. A year after my first one, I came back to lead part of the event division.',
      'Open House DTETI adalah open house departemen saya di UGM, yang diselenggarakan oleh himpunan mahasiswanya, KMTETI. Setahun setelah yang pertama, saya kembali untuk memimpin sebagian divisi acara.',
    ),
    points: t(
      [
        'Coordinated event division members through planning, preparation and the day itself.',
        'Helped run the program for more than 100 visitors.',
      ],
      [
        'Mengoordinasi anggota divisi acara dari perencanaan, persiapan, hingga hari pelaksanaan.',
        'Membantu menjalankan program untuk lebih dari 100 pengunjung.',
      ],
    ),
  },
  {
    company: 'Open House DTETI UGM 2024 (KMTETI FT UGM)',
    title: t('Staff of Event', 'Staf Acara'),
    period: 'Sep – Nov 2024',
    about: t(
      'My first committee, joined in my first semester, as a member of the event division.',
      'Kepanitiaan pertama saya, diikuti di semester pertama, sebagai anggota divisi acara.',
    ),
    points: t(
      ['Helped plan the program, prepare the rundown and run the event on the day.'],
      ['Membantu merencanakan program, menyiapkan rundown, dan menjalankan acara di hari pelaksanaan.'],
    ),
  },
]

export const education = {
  school: 'Universitas Gadjah Mada (UGM)',
  degree: t('Bachelor of Engineering in Information Engineering', 'Sarjana Teknik (S.T.) Teknologi Informasi'),
  period: t('2024 – 2028 (expected)', '2024 – 2028 (perkiraan)'),
  location: 'Yogyakarta, Indonesia',
  about: t(
    'Currently in my fifth semester, at the Department of Electrical and Information Engineering (DTETI), Faculty of Engineering.',
    'Saat ini semester 5, di Departemen Teknik Elektro dan Teknologi Informasi (DTETI), Fakultas Teknik.',
  ),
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
    title: t('Overall Winner & WDK Track Winner', 'Juara Umum & Pemenang Track WDK'),
    event: 'Tether Developers Cup 2026',
    date: 'Jul 2026',
    project: 'Tarkam',
    prize: t('$6,000 ($5,000 overall + $1,000 track)', '$6.000 ($5.000 juara umum + $1.000 track)'),
    prizeUsd: 6000,
  },
  {
    title: t('Privy Bounty Winner', 'Pemenang Bounty Privy'),
    event: 'Monad Metropolis',
    date: 'Nov 2026',
    project: 'Levra',
    prize: '$5,000',
    prizeUsd: 5000,
  },
  {
    title: t('1st Place', 'Juara 1'),
    event: 'Monad Blitz Jogja',
    date: 'Apr 2026',
    project: 'PassChick',
    prize: '$600',
    prizeUsd: 600,
  },
  {
    title: t('3rd Place', 'Juara 3'),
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
    note: t('1st ranked project from Indonesia', 'Proyek peringkat 1 dari Indonesia'),
    prize: '$250',
    prizeUsd: 250,
  },
  {
    title: t('UGM Representative', 'Perwakilan UGM'),
    event: 'GEMASTIK XVIII 2025 (Software Development)',
    date: 'Aug 2025',
    project: 'Laporin Aja!',
    badge: '🎖️',
  },
]
