// Long-form write-ups for the Projects window, keyed by project name in profile.ts.
// A project without an entry here just shows its summary.

import { t } from '../i18n.ts'

export type ProjectDetails = {
  screenshot?: string
  // Award proof shown after the screenshot, like a winner card from the organizer
  awardImages?: { src: string; width: number; height: number; caption: string }[]
  problem: string[]
  howItWorks: string[]
  whatIDid: string[]
  // Extra links next to the live site and repo, e.g. a demo video or pitch deck
  links: { label: string; url: string }[]
}

// Screenshots live in os/public/shots; BASE_URL keeps paths right when served under /os/
const shot = (slug: string) => `${import.meta.env.BASE_URL}shots/${slug}.jpg`
// Award images live in os/public/awards
const award = (file: string) => `${import.meta.env.BASE_URL}awards/${file}`

export const projectDetails: Record<string, ProjectDetails> = {
  'Tarkam': {
    screenshot: shot('tarkam'),
    awardImages: [
      {
        src: award('tarkam-winners.jpg'),
        width: 1600,
        height: 900,
        caption: t(
          'The Tether Developers Cup winners announcement: Tarkam took both Overall Winner and the WDK track.',
          'Pengumuman pemenang Tether Developers Cup: Tarkam meraih Overall Winner sekaligus track WDK.',
        ),
      },
    ],
    problem: t(
      [
        'Indonesia runs thousands of grassroots football tournaments each year, called tarkam. Village cups and neighborhood leagues collect entry fees of Rp 200K to 2M per team and offer prize pools worth millions of rupiah. All of that money is cash, held personally by the organizing committee.',
        'Nobody can check that the pot exists. Prizes shrink, payouts arrive late, and in the worst cases organizers disappear with the money. For amateur teams this is the normal experience, and trust in the organizer is the only protection they have.',
      ],
      [
        'Indonesia punya ribuan turnamen sepak bola akar rumput setiap tahun, yang disebut tarkam. Piala kampung dan liga antarwarga menarik biaya pendaftaran Rp 200K sampai 2M per tim dengan total hadiah jutaan rupiah. Semua uang itu tunai dan dipegang pribadi oleh panitia.',
        'Tidak ada yang bisa memastikan uangnya benar-benar ada. Hadiah menyusut, pembayaran telat, dan dalam kasus terburuk panitia kabur membawa uangnya. Bagi tim amatir ini hal yang biasa, dan kepercayaan pada panitia adalah satu-satunya perlindungan mereka.',
      ],
    ),
    howItWorks: t(
      [
        'Tarkam is a Next.js app with no backend. Wallets are self-custodial and built on Tether WDK: a BIP-39 seed is generated on the device and stored encrypted with PBKDF2 and AES-GCM. Teams pay their entry fee in USDT on Sepolia, and a team only counts as paid when the on-chain balance covers it. Anyone can follow the pot through a public verify page.',
        'In the default mode the pot sits in the TarkamEscrow Solidity contract. The organizer has no withdraw function. Prizes can only go to registered teams after M-of-N team approvals, paid out in one executePayout transaction. If the organizer vanishes, a refund deadline lets every team pull its entry fee back. Captains join from their own phones, and an optional EIP-7702 module sponsors their gas.',
      ],
      [
        'Tarkam adalah aplikasi Next.js tanpa backend. Wallet-nya self-custodial dan dibangun di atas Tether WDK: seed BIP-39 dibuat di perangkat dan disimpan terenkripsi dengan PBKDF2 dan AES-GCM. Tim membayar biaya pendaftaran dalam USDT di Sepolia, dan sebuah tim baru dihitung lunas jika saldo on-chain-nya mencukupi. Siapa pun bisa memantau pot hadiah lewat halaman verifikasi publik.',
        'Pada mode default, pot hadiah disimpan di smart contract Solidity TarkamEscrow. Panitia tidak punya fungsi withdraw. Hadiah hanya bisa dikirim ke tim terdaftar setelah persetujuan M-of-N tim, dan dibayarkan dalam satu transaksi executePayout. Jika panitia menghilang, batas waktu refund memungkinkan setiap tim menarik kembali biaya pendaftarannya. Kapten bergabung dari ponsel masing-masing, dan modul EIP-7702 opsional menanggung gas mereka.',
      ],
    ),
    whatIDid: t(
      [
        'Built the first versions of the app, from the Next.js scaffold and the self-custodial wallet layer to tournaments, brackets and on-chain team payments.',
        'Added the escrow payout and refund panels that call the TarkamEscrow contract through WDK.',
        'Wrote the captain join page with a QR share link, so each team approves and deposits from its own phone.',
        'Implemented the gasless captain path using WDK\'s EIP-7702 and ERC-4337 module.',
        'Added the English and Indonesian translations, the rule-based Wasit AI assistant, the unknown-depositors view, and the 51 contract and parser tests with an Etherscan verification script.',
      ],
      [
        'Membangun versi-versi awal aplikasi, mulai dari scaffold Next.js dan lapisan wallet self-custodial sampai turnamen, bracket, dan pembayaran tim on-chain.',
        'Menambahkan panel payout dan refund escrow yang memanggil kontrak TarkamEscrow lewat WDK.',
        'Menulis halaman join untuk kapten dengan link QR yang bisa dibagikan, sehingga tiap tim menyetujui dan menyetor dari ponselnya sendiri.',
        'Mengimplementasikan jalur kapten tanpa gas (gasless) memakai modul EIP-7702 dan ERC-4337 dari WDK.',
        'Menambahkan terjemahan bahasa Inggris dan Indonesia, asisten Wasit AI berbasis aturan, tampilan penyetor tak dikenal, serta 51 tes kontrak dan parser beserta skrip verifikasi Etherscan.',
      ],
    ),
    links: [
      { label: t('Demo video', 'Video demo'), url: 'https://youtu.be/CUrzHlDYxN0' },
      { label: t('Contract', 'Kontrak'), url: 'https://sepolia.etherscan.io/address/0xd572cffB8d01f1FFD129A88F301209dA346E2d5f' },
    ],
  },
  'PassChick': {
    screenshot: shot('passchick'),
    awardImages: [
      {
        src: award('passchick-blitz.jpg'),
        width: 1600,
        height: 900,
        caption: t(
          '1st place and $600 at Monad Blitz Jogja Vol. 1, my first hackathon.',
          'Juara 1 dan $600 di Monad Blitz Jogja Vol. 1, hackathon pertama saya.',
        ),
      },
      {
        src: award('passchick-celo.jpg'),
        width: 1600,
        height: 900,
        caption: t(
          'The final Celo Proof of Ship (May 2026) leaderboard for Indonesia: PassChick ranked 1st, and 10th overall.',
          'Leaderboard final Celo Proof of Ship (Mei 2026) dari Indonesia: PassChick di peringkat 1, dan peringkat 10 secara keseluruhan.',
        ),
      },
    ],
    problem: t(
      [
        'Crash games are easy to exploit with bots. A script can time its exit perfectly, drain rewards and make the game worse for real players.',
        'PassChick answers this with a Trust Passport, a tiered credential issued on-chain, and it only lets passport holders play.',
      ],
      [
        'Game crash mudah dieksploitasi dengan bot. Skrip bisa menentukan waktu keluar dengan sempurna, menguras hadiah, dan merusak pengalaman pemain asli.',
        'PassChick menjawabnya dengan Trust Passport, kredensial berjenjang yang diterbitkan on-chain, dan hanya pemegang passport yang boleh bermain.',
      ],
    ),
    howItWorks: t(
      [
        'PassChick is a chicken-crossing crash game on Celo mainnet. Players connect through MiniPay or any EVM wallet via Reown AppKit, deposit USDC into the GameVault contract, and start a session that locks the stake on-chain through GameSettlement. Gameplay runs in real time over Socket.io, and the frontend is Next.js with wagmi and viem.',
        'An Express and TypeScript backend is the authority on each game. It signs the result with an EIP-712 signature and relays it to the contract, and it never holds player funds. The vault splits balances into available, locked and treasury so players can audit them. TrustPassport is a backend-signed credential stored on-chain in tiers. Sessions and leaderboards live in Supabase. The contracts are Solidity with OpenZeppelin UUPS proxies.',
      ],
      [
        'PassChick adalah game crash ayam menyeberang jalan di Celo mainnet. Pemain terhubung lewat MiniPay atau wallet EVM mana pun via Reown AppKit, mendeposit USDC ke kontrak GameVault, lalu memulai sesi yang mengunci taruhan on-chain lewat GameSettlement. Gameplay berjalan real time lewat Socket.io, dan frontend-nya Next.js dengan wagmi dan viem.',
        'Backend Express dan TypeScript menjadi otoritas untuk setiap game. Backend menandatangani hasilnya dengan tanda tangan EIP-712 dan meneruskannya ke kontrak, tanpa pernah memegang dana pemain. Vault membagi saldo menjadi available, locked, dan treasury agar pemain bisa mengauditnya. TrustPassport adalah kredensial yang ditandatangani backend dan disimpan on-chain per tier. Sesi dan leaderboard disimpan di Supabase. Kontraknya ditulis dengan Solidity memakai proxy UUPS OpenZeppelin.',
      ],
    ),
    whatIDid: t(
      [
        'Built the backend core: SIWE wallet authentication, the game and settlement services, the Socket.io gateway and the server bootstrap.',
        'Implemented the EIP-712 signing and on-chain settlement path, plus the blockchain listener and recovery worker.',
        'Added the vault, passport, faucet, player and leaderboard routes, and hardened auth with rate limiting and a mainnet faucet guard.',
        'Built the v2 backend foundation: monthly seasons, daily ticket claims, an operator batch executor and one-ticket play.',
        'Made the listener replay ticket events it missed while down, and wrote the Celo Sepolia staging runbook.',
      ],
      [
        'Membangun inti backend: autentikasi wallet SIWE, layanan game dan settlement, gateway Socket.io, dan bootstrap server.',
        'Mengimplementasikan penandatanganan EIP-712 dan jalur settlement on-chain, ditambah blockchain listener dan recovery worker.',
        'Menambahkan route vault, passport, faucet, player, dan leaderboard, serta memperkuat autentikasi dengan rate limiting dan pengaman faucet di mainnet.',
        'Membangun fondasi backend v2: season bulanan, klaim tiket harian, operator batch executor, dan permainan satu tiket.',
        'Membuat listener memutar ulang event tiket yang terlewat saat mati, dan menulis runbook staging Celo Sepolia.',
      ],
    ),
    links: [
      { label: t('Contract (GameVault)', 'Kontrak (GameVault)'), url: 'https://celoscan.io/address/0x8FB74c2a678811aECC6Ed98Bd5Bc70E1119b7B61' },
      { label: t('Contract (GameSettlement)', 'Kontrak (GameSettlement)'), url: 'https://celoscan.io/address/0x29b5333E2fbd4de48BD5fe14b3972d6Af24aa01E' },
      { label: t('Contract (TrustPassport)', 'Kontrak (TrustPassport)'), url: 'https://celoscan.io/address/0x4Bf6D3C0dBbC14eF0C7f2a4daeD7D97418Fc5aDf' },
    ],
  },
  'Snitch': {
    screenshot: shot('snitch'),
    awardImages: [
      {
        src: award('snitch-chainhack.jpg'),
        width: 1600,
        height: 900,
        caption: t(
          'The ChainHack 2026 results, announced after Demo Day: Snitch took 3rd place.',
          'Hasil ChainHack 2026 yang diumumkan setelah Demo Day: Snitch meraih juara 3.',
        ),
      },
    ],
    problem: t(
      [
        'The EU deforestation regulation (EUDR) applies from 30 December 2026. Exporters of palm oil, rubber and timber must show plot-level geolocation and proof of no deforestation after 31 December 2020. Today the proof is usually a PDF certificate, signed once and valid for a year.',
        'If a plot is cleared a month later, the PDF still looks valid until the next audit. Audits also cost tens of thousands of euros per cycle, which smallholders cannot pay, so they risk being shut out of the EU market.',
      ],
      [
        'Regulasi deforestasi Uni Eropa (EUDR) berlaku mulai 30 Desember 2026. Eksportir minyak sawit, karet, dan kayu harus menunjukkan geolokasi tingkat plot dan bukti tidak ada deforestasi setelah 31 Desember 2020. Saat ini buktinya biasanya sertifikat PDF, ditandatangani sekali dan berlaku setahun.',
        'Jika sebuah plot dibuka sebulan kemudian, PDF itu tetap tampak valid sampai audit berikutnya. Audit juga memakan puluhan ribu euro per siklus, yang tidak sanggup dibayar petani kecil, sehingga mereka berisiko tersingkir dari pasar Uni Eropa.',
      ],
    ),
    howItWorks: t(
      [
        'Snitch collects evidence with deterministic code: Global Forest Watch deforestation alerts decoded from public tiles, GLEIF legal-entity checks, OFAC and EU sanctions lists, and a cross-check of two RSPO mill datasets. An AI agent (Gemini 2.5 Flash, with zod-validated output) then challenges the exporter\'s claims. Every finding must cite an evidence ID in the bundle. Invented citations are rejected, and repeated failures give an INCONCLUSIVE result.',
        'A named human reviewer approves, rejects or overrides. Only then is an attestation issued through the Ethereum Attestation Service on Base Sepolia, with the evidence bundle hash anchored. A watcher runs every 15 minutes from GitHub Actions and re-reads the newest satellite tiles. If new alerts contradict the evidence window, it calls revoke(). The README shows one attestation that revoked itself 162 seconds after issuance.',
      ],
      [
        'Snitch mengumpulkan bukti dengan kode yang deterministik: peringatan deforestasi Global Forest Watch yang didekode dari tile publik, pengecekan badan hukum GLEIF, daftar sanksi OFAC dan UE, serta pencocokan silang dua dataset pabrik RSPO. Lalu agen AI (Gemini 2.5 Flash, dengan output tervalidasi zod) menantang klaim eksportir. Setiap temuan harus mengutip ID bukti di dalam bundle. Kutipan karangan ditolak, dan kegagalan berulang menghasilkan status INCONCLUSIVE.',
        'Seorang reviewer manusia yang tercatat namanya menyetujui, menolak, atau meng-override. Baru setelah itu attestation diterbitkan lewat Ethereum Attestation Service di Base Sepolia, dengan hash bundle bukti yang di-anchor. Sebuah watcher berjalan tiap 15 menit dari GitHub Actions dan membaca ulang tile satelit terbaru. Jika peringatan baru bertentangan dengan jendela waktu bukti, watcher memanggil revoke(). README menampilkan satu attestation yang mencabut dirinya sendiri 162 detik setelah diterbitkan.',
      ],
    ),
    whatIDid: t(
      [
        'Built the evidence connectors for Global Forest Watch tile decoding, GLEIF, OFAC and EU sanctions screening, and the RSPO mill cross-check.',
        'Wrote the EAS client on viem to issue, revoke and read attestations on Base Sepolia, and registered the Snitch schema.',
        'Implemented the contradiction agent that must cite evidence IDs, and the verification job runner with intake, review and attest endpoints.',
        'Built the watcher that revokes attestations on new evidence, along with the public verification page and the GitHub Actions schedule.',
        'Hardened the backend by closing an SSRF hole in the public verify endpoint, adding fail-closed cron authorization, and checking the attester balance before sending a transaction.',
      ],
      [
        'Membangun konektor bukti untuk dekode tile Global Forest Watch, GLEIF, screening sanksi OFAC dan UE, serta pencocokan silang pabrik RSPO.',
        'Menulis klien EAS dengan viem untuk menerbitkan, mencabut, dan membaca attestation di Base Sepolia, serta mendaftarkan schema Snitch.',
        'Mengimplementasikan agen kontradiksi yang wajib mengutip ID bukti, dan job runner verifikasi dengan endpoint intake, review, dan attest.',
        'Membangun watcher yang mencabut attestation saat ada bukti baru, lengkap dengan halaman verifikasi publik dan jadwal GitHub Actions.',
        'Memperkuat backend dengan menutup celah SSRF di endpoint verify publik, menambahkan otorisasi cron yang fail-closed, dan mengecek saldo attester sebelum mengirim transaksi.',
      ],
    ),
    links: [],
  },
  'Potluck': {
    screenshot: shot('potluck'),
    problem: t(
      [
        'RPC nodes tell a dApp what the state is right now. But dApps also need history: transfers, holders, who inherited what, and when. Today almost every dApp runs or rents an indexer server to get it.',
        'That means users have to trust the server database, and when the server goes away, the history goes with it.',
      ],
      [
        'Node RPC hanya memberi tahu kondisi state saat ini. Padahal dApp juga butuh riwayat: transfer, holder, siapa mewarisi apa, dan kapan. Sekarang hampir semua dApp menjalankan atau menyewa indexer server untuk itu.',
        'Artinya pengguna harus percaya pada database server tersebut, dan kalau servernya hilang, riwayatnya ikut hilang.',
      ],
    ),
    howItWorks: t(
      [
        'A publisher runs a JSON spec against a source chain (Polkadot Asset Hub, Kusama Asset Hub or Portaldot). The result is compact index chunks stored in Portaldot TransactionStorage, where validators must keep proving they hold the data. A manifest is registered in PotluckRegistry.sol, a Solidity contract on pallet-revive that I deployed to both PVM and EVM.',
        'The browser fetches only the chunks it needs and verifies them against the source chain, not against the publisher. L1 checks integrity, L2 re-derives every row from its block events, and L3 reconciles balances so even hidden rows get caught. When direct sync is cheap the SDK syncs directly, otherwise it uses verified snapshots. A lying publisher gets flagged on chain.',
      ],
      [
        'Seorang publisher menjalankan spec JSON terhadap source chain (Polkadot Asset Hub, Kusama Asset Hub, atau Portaldot). Hasilnya chunk index yang ringkas, disimpan di Portaldot TransactionStorage, tempat validator harus terus membuktikan mereka menyimpan datanya. Manifest didaftarkan di PotluckRegistry.sol, smart contract Solidity di pallet-revive yang saya deploy ke PVM dan EVM.',
        'Browser hanya mengambil chunk yang dibutuhkan lalu memverifikasinya ke source chain, bukan ke publisher. L1 memeriksa integritas, L2 menurunkan ulang tiap baris dari event blok, dan L3 merekonsiliasi saldo sehingga baris yang disembunyikan pun ketahuan. Kalau direct sync murah, SDK langsung sync. Kalau tidak, SDK memakai snapshot terverifikasi. Publisher yang berbohong akan ditandai on chain.',
      ],
    ),
    whatIDid: t(
      [
        'Wrote PotluckRegistry.sol in Solidity, built for PVM and EVM and deployed to the Portaldot V3 testnet, with 21 Foundry tests at 100% coverage.',
        'Built the core verification library: runtime-aware event decoding, canonical chunks and manifests, and the L1, L2 and L3 checks.',
        'Built @potluck/client, a browser SDK with direct sync, snapshot loading, account history and a live tail.',
        'Built the publisher CLI (build, verify, publish, renew, sync and a tamper demo that forges a chunk to show L3 catching it).',
        'Built two static apps, Pantry for browsing and verifying histories and Wasiat-lite for inheritance plans, plus the landing page.',
        'Published real histories to Portaldot, for example 114,460 Polkadot Asset Hub rows that load in the browser in about 6 seconds.',
      ],
      [
        'Menulis PotluckRegistry.sol dalam Solidity, di-build untuk PVM dan EVM dan di-deploy ke testnet Portaldot V3, dengan 21 test Foundry dan coverage 100%.',
        'Membangun library verifikasi inti: decoding event yang sadar runtime, chunk dan manifest kanonik, serta pemeriksaan L1, L2, dan L3.',
        'Membangun @potluck/client, SDK browser dengan direct sync, loading snapshot, riwayat akun, dan live tail.',
        'Membangun CLI publisher (build, verify, publish, renew, sync, dan demo tamper yang memalsukan chunk untuk menunjukkan L3 menangkapnya).',
        'Membangun dua app statis, Pantry untuk menjelajah dan memverifikasi riwayat serta Wasiat-lite untuk rencana warisan, plus landing page.',
        'Mempublikasikan riwayat nyata ke Portaldot, misalnya 114.460 baris Polkadot Asset Hub yang termuat di browser dalam sekitar 6 detik.',
      ],
    ),
    links: [
      { label: t('Pantry app', 'App Pantry'), url: 'https://wngstnr-code.github.io/potluck/pantry/' },
      { label: 'Wasiat-lite', url: 'https://wngstnr-code.github.io/potluck/wasiat/' },
      { label: t('Contract', 'Kontrak'), url: 'https://node-console.portaldot.dev/#/explorer/query/236926' },
      { label: t('Docs', 'Dokumentasi'), url: 'https://github.com/wngstnr-code/potluck/blob/main/docs/ARCHITECTURE.md' },
    ],
  },
  'Ejecto': {
    screenshot: shot('ejecto'),
    problem: t(
      [
        'Most memecoins die fast. When one does, holders race to sell into a falling curve: the fastest get something, the last ones get almost nothing.',
        'The most loyal holders lose the most, and the fees they paid never come back to them.',
      ],
      [
        'Kebanyakan memecoin mati cepat. Saat itu terjadi, holder berebut menjual ke curve yang jatuh: yang tercepat dapat sedikit, yang terakhir hampir tidak dapat apa-apa.',
        'Holder paling setia justru rugi paling banyak, dan fee yang mereka bayar tidak pernah kembali.',
      ],
    ),
    howItWorks: t(
      [
        'Every coin is its own Rust contract on NEAR with a bonding curve and no access keys, so nobody can upgrade or drain it. A small part of each trade goes into the Ejecto Fund. When trading volume stays under the alive line for 14 days, anyone can press EJECT. Trading stops forever and each holder claims a pro-rata share of the reserve, plus a fund share weighted by NEAR at risk times time held.',
        'A dying coin can also be rescued. In a Mayday, the crew pledges NEAR for 3 days toward a target. If it is reached, all pledges buy in at one price and the coin lives on. If not, every pledge comes back in full. In my 500-coin simulation, the share of the last quarter of sellers wiped out fell from 24.8% to 0%.',
      ],
      [
        'Setiap coin adalah contract Rust sendiri di NEAR dengan bonding curve dan tanpa access key, jadi tidak ada yang bisa meng-upgrade atau menguras isinya. Sebagian kecil dari tiap trade masuk ke Ejecto Fund. Kalau volume trading tetap di bawah alive line selama 14 hari, siapa pun bisa menekan EJECT. Trading berhenti selamanya dan tiap holder mengklaim bagian pro-rata dari reserve, ditambah bagian fund yang dibobot oleh NEAR yang dipertaruhkan dikali lama memegang.',
        'Coin yang sekarat juga bisa diselamatkan. Dalam Mayday, crew menjanjikan NEAR selama 3 hari menuju sebuah target. Kalau tercapai, semua pledge membeli di satu harga dan coin hidup lagi. Kalau tidak, setiap pledge kembali penuh. Dalam simulasi 500 coin saya, porsi seperempat penjual terakhir yang habis terkuras turun dari 24,8% menjadi 0%.',
      ],
    ),
    whatIDid: t(
      [
        'Wrote the coin contract in Rust: bonding curve, Ejecto Fund, alive detector, EJECT and claim, and the Mayday rescue with no loop over pledgers.',
        'Wrote the factory contract that launches each coin keyless in one atomic batch, then froze it and removed its key. Both contracts are source verified on NearBlocks.',
        'Wrote 100 coin unit tests, 18 factory tests and 5 sandbox tests, plus a chain check script that re-verifies the live deployment without a wallet.',
        'Built an agent-based simulation of 500 coins first, to test the fund and the Mayday before writing the contracts.',
        'Built the static web app in Next.js: landing, Coins, Coin, Launch and My seats, with price history rebuilt from on-chain events and wallet sign-in through NEAR Connect.',
        'Deployed everything to NEAR testnet, recorded the demo run on chain and shipped the app on Vercel.',
      ],
      [
        'Menulis contract coin dalam Rust: bonding curve, Ejecto Fund, alive detector, EJECT dan claim, serta rescue Mayday tanpa loop atas para pledger.',
        'Menulis contract factory yang meluncurkan tiap coin tanpa key dalam satu atomic batch, lalu membekukannya dan menghapus key-nya. Kedua contract sudah source verified di NearBlocks.',
        'Menulis 100 unit test coin, 18 test factory, dan 5 test sandbox, plus script chain check yang memverifikasi ulang deployment live tanpa wallet.',
        'Membangun simulasi berbasis agen untuk 500 coin lebih dulu, untuk menguji fund dan Mayday sebelum contract ditulis.',
        'Membangun web app statis dengan Next.js: landing, Coins, Coin, Launch, dan My seats, dengan riwayat harga yang disusun ulang dari event on-chain dan login wallet lewat NEAR Connect.',
        'Men-deploy semuanya ke testnet NEAR, merekam demo run on chain, dan merilis app di Vercel.',
      ],
    ),
    links: [
      { label: t('Demo video', 'Video demo'), url: 'https://x.com/Dudung_gg/status/2120827304754766145' },
      { label: t('Contract', 'Kontrak'), url: 'https://testnet.nearblocks.io/address/fleet.ejecto.testnet/contract/code' },
      { label: t('Docs', 'Dokumentasi'), url: 'https://github.com/wngstnr-code/ejecto/blob/main/docs/mechanism.md' },
    ],
  },
  'Levra': {
    screenshot: shot('levra'),
    awardImages: [
      {
        src: award('levra-card.jpg'),
        width: 1600,
        height: 900,
        caption: t(
          'The Metropolis winner card: $5,000 from the Privy bounty, shared by Monad.',
          'Kartu pemenang Metropolis: $5.000 dari bounty Privy, dibagikan oleh Monad.',
        ),
      },
    ],
    problem: t(
      [
        'Tokenized stocks trade around the clock on Monad, but their price only moves for real while the US market is open. A leveraged position that looks safe on Friday evening can sit far past its liquidation price on Monday morning, and the holder cannot react over the weekend.',
        'Anyone who wants leverage, a short, or a way to lend tokenized stocks has to pick between separate venues and manage that gap alone.',
      ],
      [
        'Saham yang ditokenisasi diperdagangkan 24 jam di Monad, tetapi harganya baru benar-benar bergerak saat pasar AS buka. Posisi leverage yang tampak aman di Jumat sore bisa berada jauh melewati harga likuidasinya pada Senin pagi, dan pemegangnya tidak bisa bereaksi selama akhir pekan.',
        'Siapa pun yang ingin leverage, short, atau meminjamkan saham tokenisasi harus memilih antara berbagai venue terpisah dan mengelola celah itu sendirian.',
      ],
    ),
    howItWorks: t(
      [
        'Levra is a margin account that builds on existing protocols instead of running its own exchange or pool. A MarginRouter opens a long in one transaction: it takes a free Morpho flash loan, adds the user\'s margin, buys the stock token through KyberSwap (Uniswap v4 and Monday Trade), deposits it as collateral in the user\'s own Morpho position, borrows USDC against it, checks the soft limit, and repays the flash loan. A short runs the same flow in reverse.',
        'A RiskManager keeps a soft limit per market that tightens before the US close, on top of Morpho\'s hard liquidation limit. A SessionOracle wraps the Anchored oracle, and keepers post the next market close. Contracts hold no tokens between transactions and are not upgradeable, and closing a position can never be paused.',
      ],
      [
        'Levra adalah margin account yang dibangun di atas protokol yang sudah ada, bukan menjalankan exchange atau pool sendiri. MarginRouter membuka posisi long dalam satu transaksi: mengambil flash loan Morpho gratis, menambahkan margin pengguna, membeli token saham lewat KyberSwap (Uniswap v4 dan Monday Trade), menyetorkannya sebagai jaminan di posisi Morpho milik pengguna, meminjam USDC dengan jaminan itu, mengecek soft limit, lalu melunasi flash loan. Posisi short menjalankan alur yang sama secara terbalik.',
        'RiskManager menjaga soft limit per pasar yang mengetat menjelang penutupan pasar AS, di atas batas likuidasi keras Morpho. SessionOracle membungkus oracle Anchored, dan keeper memposting waktu penutupan pasar berikutnya. Kontrak tidak menyimpan token di antara transaksi dan tidak bisa di-upgrade, dan penutupan posisi tidak pernah bisa di-pause.',
      ],
    ),
    whatIDid: t(
      [
        'Wrote the Solidity contracts: the MarginRouter, RiskManager, SessionOracle, Lens and Liquidator, with Foundry fork tests for long, short, protection and liquidation.',
        'Hardened them with a reentrancy guard on liquidate, an invariant campaign on a mainnet fork, a fuzz suite for the session oracle, and Slither in CI.',
        'Deployed the five markets and the USDC vault to Monad mainnet, then ran the first real long, short and vault deposit there and recorded the transactions.',
        'Added the scripts that grant keeper and poster roles and that close open positions and redeem vault shares on mainnet.',
        'Built the shared package of ABIs, addresses and API schemas that the web app and backend import.',
      ],
      [
        'Menulis smart contract Solidity: MarginRouter, RiskManager, SessionOracle, Lens, dan Liquidator, dengan tes fork Foundry untuk long, short, proteksi, dan likuidasi.',
        'Memperkuatnya dengan reentrancy guard pada liquidate, kampanye invariant di fork mainnet, suite fuzz untuk session oracle, dan Slither di CI.',
        'Men-deploy lima pasar dan vault USDC ke Monad mainnet, lalu menjalankan long, short, dan deposit vault sungguhan pertama di sana dan mencatat transaksinya.',
        'Menambahkan skrip untuk memberi peran keeper dan poster, serta untuk menutup posisi terbuka dan menebus share vault di mainnet.',
        'Membangun paket bersama berisi ABI, alamat, dan schema API yang diimpor oleh aplikasi web dan backend.',
      ],
    ),
    links: [
      { label: t('Docs', 'Dokumentasi'), url: 'https://github.com/wngstnr-code/levra/blob/main/docs/public/contracts.md' },
      { label: t('Contract', 'Kontrak'), url: 'https://monadscan.com/address/0xa3F19ac30Be34028D9a0CaAcaF00c0b7295Fc2E6' },
    ],
  },
  'Halyard': {
    screenshot: shot('halyard'),
    problem: t(
      [
        'People who borrow against bStocks (TSLAB, NVDAB, SPCXB) on Venus keep large safety buffers. Nothing protects them when the US market reopens with a gap, and a liquidation costs 10%.',
        'So borrowers leave most of their borrowing power unused, only to stay safe over the weekend.',
      ],
      [
        'Orang yang meminjam dengan jaminan bStocks (TSLAB, NVDAB, SPCXB) di Venus menjaga buffer keamanan yang besar. Tidak ada yang melindungi mereka saat pasar AS dibuka kembali dengan gap, dan likuidasi memakan biaya 10%.',
        'Akibatnya peminjam membiarkan sebagian besar daya pinjamnya menganggur, hanya demi aman selama akhir pekan.',
      ],
    ),
    howItWorks: t(
      [
        'The user sets a policy once: a trigger, a target health, a weekend target, slippage, expiry and which bStocks may be sold. When the US market is about to close for the weekend, or health drops, anyone can call the permissionless protect(user) on HalyardVault.',
        'The vault runs one atomic transaction. A free flash loan from Lista Moolah repays part of the Venus debt, a slice of bStock collateral is redeemed and sold on PancakeSwap, and the flash loan is paid back. A MarketClock contract handles NYSE session math, including DST, holidays and early closes. The contracts are immutable, have no owner and never borrow for a user.',
      ],
      [
        'Pengguna menetapkan policy sekali saja: trigger, target health, target akhir pekan, slippage, masa berlaku, dan bStocks mana yang boleh dijual. Saat pasar AS akan tutup untuk akhir pekan, atau health turun, siapa pun bisa memanggil protect(user) yang permissionless di HalyardVault.',
        'Vault menjalankan satu transaksi atomik. Flash loan gratis dari Lista Moolah melunasi sebagian utang Venus, sebagian jaminan bStock ditebus dan dijual di PancakeSwap, lalu flash loan dibayar kembali. Kontrak MarketClock menangani perhitungan sesi NYSE, termasuk DST, hari libur, dan penutupan lebih awal. Kontraknya immutable, tanpa owner, dan tidak pernah meminjam atas nama pengguna.',
      ],
    ),
    whatIDid: t(
      [
        'Wrote HalyardVault and MarketClock in Solidity with Foundry, including unit tests and mainnet fork tests.',
        'Deployed and verified HalyardVault on BSC mainnet, using a deploy script with wiring checks that I also tested on a fork.',
        'Built the static Next.js frontend: landing page, Dashboard, Protect, Simulator and Keeper pages, reading Venus positions straight from chain.',
        'Wrote the open-source keeper script and a Wallet Skill for the Binance Agentic Wallet.',
        'Deployed the app to Vercel and wrote the architecture and decision docs.',
      ],
      [
        'Menulis HalyardVault dan MarketClock dalam Solidity dengan Foundry, termasuk unit test dan tes fork mainnet.',
        'Men-deploy dan memverifikasi HalyardVault di BSC mainnet, memakai skrip deploy dengan pengecekan wiring yang juga saya tes di fork.',
        'Membangun frontend Next.js statis: landing page, halaman Dashboard, Protect, Simulator, dan Keeper, yang membaca posisi Venus langsung dari chain.',
        'Menulis skrip keeper open-source dan Wallet Skill untuk Binance Agentic Wallet.',
        'Men-deploy aplikasi ke Vercel dan menulis dokumen arsitektur dan keputusan desain.',
      ],
    ),
    links: [],
  },
  'Nokturn': {
    screenshot: shot('nokturn'),
    problem: t(
      [
        'Most trading of tokenized equities on Robinhood Chain happens while the underlying market is closed, when there is no official reference price. In the README\'s own Dune data for August 2026, 74.1% of 8.58 million stock token trades landed while NYSE was closed.',
        'Off-hours execution is worse in the tail: at p99, price movement between trades was 8.5 times the open session. Traders get occasionally bad fills and no reference to judge them by.',
      ],
      [
        'Sebagian besar perdagangan ekuitas tokenisasi di Robinhood Chain terjadi saat pasar acuannya tutup, ketika tidak ada harga referensi resmi. Dalam data Dune milik README untuk Agustus 2026, 74,1% dari 8,58 juta trade token saham terjadi saat NYSE tutup.',
        'Eksekusi di luar jam bursa lebih buruk di bagian ekor distribusi: pada p99, pergerakan harga antar trade 8,5 kali sesi buka. Trader sesekali mendapat fill yang buruk dan tidak punya acuan untuk menilainya.',
      ],
    ),
    howItWorks: t(
      [
        'A wallet signs an intent through Permit2 and pays no gas. A coordinator API collects intents for one batch window, 10 seconds while NYSE is open and up to 60 seconds on weekends. A solver nets buyers against sellers at one clearing price and routes only the residual to Uniswap V3. An immutable Settlement contract checks limits, the price band and the oracle, pays out, and emits the result next to the venue baseline computed from pool state.',
        'If a batch cannot beat that baseline, it settles at the venue price and charges no fee. The price source follows the session: Chainlink feeds normally, and a 30 minute pool TWAP with a 1,500 bps drift cap on weekends, when the feeds freeze. Solvers post a 500 USDG bond.',
      ],
      [
        'Wallet menandatangani intent lewat Permit2 tanpa membayar gas. API coordinator mengumpulkan intent dalam satu jendela batch, 10 detik saat NYSE buka dan sampai 60 detik di akhir pekan. Solver mencocokkan pembeli dengan penjual di satu harga kliring dan hanya meneruskan sisanya ke Uniswap V3. Kontrak Settlement yang immutable memeriksa batas, price band, dan oracle, membayarkan hasilnya, dan mengeluarkan event hasil di samping baseline venue yang dihitung dari state pool.',
        'Jika sebuah batch tidak bisa mengalahkan baseline itu, batch diselesaikan di harga venue dan tidak dikenai fee. Sumber harga mengikuti sesi: feed Chainlink pada kondisi normal, dan TWAP pool 30 menit dengan batas drift 1.500 bps di akhir pekan, saat feed membeku. Solver memasang bond 500 USDG.',
      ],
    ),
    whatIDid: t(
      [
        'Wrote and tested the Solidity settlement contracts, with fuzz, invariant and mainnet fork tests.',
        'Added Echidna campaigns, Halmos proofs and a mutation runner to check the clearing and rounding math.',
        'Wrote the deployment scripts and ran the testnet rehearsals before the mainnet deployment on Robinhood Chain.',
        'Added emergency stops, on-chain exposure cap ceilings and a governed solver bond.',
        'Helped build the landing page and polish the app.',
      ],
      [
        'Menulis dan menguji smart contract settlement Solidity, dengan tes fuzz, invariant, dan fork mainnet.',
        'Menambahkan kampanye Echidna, bukti Halmos, dan mutation runner untuk memeriksa matematika kliring dan pembulatan.',
        'Menulis skrip deployment dan menjalankan latihan di testnet sebelum deployment mainnet di Robinhood Chain.',
        'Menambahkan emergency stop, batas atas exposure cap on-chain, dan bond solver yang diatur lewat governance.',
        'Ikut membangun landing page dan memoles aplikasinya.',
      ],
    ),
    links: [
      { label: t('Demo video', 'Video demo'), url: 'https://drive.google.com/file/d/17XZ65qgqnpxXPSbI9Xrq3-qwA0wVzCPU/view?usp=sharing' },
      { label: t('Technical report', 'Laporan teknis'), url: 'https://drive.google.com/drive/folders/11-DkCsKXMJsj-1Jb4owT-TWUeg_9kd0Y?usp=drive_link' },
      { label: t('Contract', 'Kontrak'), url: 'https://robinhoodchain.blockscout.com/address/0x92075BaA431Cb3A4CeaD3F6E676d26F6c0bCb934' },
    ],
  },
  'Reckonz': {
    screenshot: shot('reckonz'),
    problem: t(
      [
        'Tokenized equities now exist on X Layer, but the pools behind them are thin and can change by multiples within a week. Allocation tools still show a clean pie chart, take the full amount and hand the difference to the user as slippage.',
        'Agents that trade for a user make it worse. A session key is bounded by where funds may go and how much, but not by whether the price can be defended or whether the depth is really there. And afterwards, the system that made the trade usually writes its own report.',
      ],
      [
        'Ekuitas tokenisasi kini sudah ada di X Layer, tetapi pool di baliknya tipis dan nilainya bisa berubah berkali lipat dalam seminggu. Alat alokasi masih menampilkan pie chart yang rapi, mengambil seluruh jumlah, lalu menyerahkan selisihnya ke pengguna sebagai slippage.',
        'Agen yang berdagang atas nama pengguna memperburuk keadaan. Session key dibatasi oleh ke mana dana boleh pergi dan berapa banyak, tetapi tidak oleh apakah harganya bisa dipertahankan atau apakah kedalaman likuiditasnya benar-benar ada. Dan setelahnya, sistem yang melakukan trade biasanya menulis laporannya sendiri.',
      ],
    ),
    howItWorks: t(
      [
        'Reckonz sizes each leg against live Uniswap V3 depth and executes only what the pools can take inside the user\'s impact limit. A FairValueOracle publishes a value, a band and a gap-risk score, or refuses to publish when it cannot defend a number. It withholds and never corrects. The server returns an inert plan, and the user\'s wallet signs a Permit2 authorisation scoped to one token, a capped amount and twenty minutes.',
        'An Executor contract pulls funds, swaps, settles and records a receipt in one transaction, and asserts it holds nothing on return. PolicyGuard reverts the same transaction if a bound breaks. ReceiptRegistry stores history the agent cannot author, and each fill links to an evidence hash that anyone can re-derive.',
      ],
      [
        'Reckonz menentukan ukuran tiap leg berdasarkan kedalaman Uniswap V3 secara langsung dan hanya mengeksekusi apa yang sanggup ditampung pool dalam batas dampak harga pengguna. FairValueOracle menerbitkan nilai, band, dan skor gap-risk, atau menolak menerbitkan jika tidak bisa mempertanggungjawabkan angkanya. Ia menahan dan tidak pernah mengoreksi. Server mengembalikan rencana yang inert, dan wallet pengguna menandatangani otorisasi Permit2 yang dibatasi untuk satu token, jumlah tertentu, dan dua puluh menit.',
        'Kontrak Executor menarik dana, melakukan swap, menyelesaikan, dan mencatat receipt dalam satu transaksi, lalu memastikan tidak ada dana tersisa saat selesai. PolicyGuard me-revert transaksi yang sama jika ada batas yang dilanggar. ReceiptRegistry menyimpan riwayat yang tidak bisa ditulis oleh agen, dan setiap fill terhubung ke evidence hash yang bisa diturunkan ulang oleh siapa pun.',
      ],
    ),
    whatIDid: t(
      [
        'Started the project and built its core: Uniswap V3 math in BigInt, a multi-tick pool simulation, and a planner that searches capacity and slices orders across a basket.',
        'Wrote and deployed the Solidity contracts: FairValueOracle, ReceiptRegistry, ExitTriggers, PolicyGuard and the Executor that routes through Permit2, later adding sell support and a fix so users can always exit a position.',
        'Built the fair-value oracle, with its value, confidence band and gap risk, and the backend around it: the publisher, the drift sampler, the evidence archive and a health endpoint that returns 503 when no fill can succeed.',
        'Added the track record derived from settled fills and the mandate tooling, with tests pinned to chain state.',
        'Moved the console into the browser, so users can fill and exit straight from the page, and confirmed it with real fills on mainnet.',
      ],
      [
        'Memulai proyek ini dan membangun intinya: matematika Uniswap V3 dalam BigInt, simulasi pool multi-tick, dan planner yang mencari kapasitas dan membagi order ke seluruh basket.',
        'Menulis dan men-deploy smart contract Solidity: FairValueOracle, ReceiptRegistry, ExitTriggers, PolicyGuard, dan Executor yang melewati Permit2, kemudian menambahkan dukungan sell dan perbaikan agar pengguna selalu bisa keluar dari posisi.',
        'Membangun fair-value oracle dengan nilai, confidence band, dan gap risk-nya, serta backend di sekitarnya: publisher, drift sampler, arsip bukti, dan endpoint health yang mengembalikan 503 saat tidak ada fill yang bisa berhasil.',
        'Menambahkan track record yang diturunkan dari fill yang sudah settle dan tooling mandate, dengan tes yang dipatok ke state chain.',
        'Memindahkan console ke browser sehingga pengguna bisa fill dan keluar langsung dari halaman, dan mengonfirmasinya dengan fill sungguhan di mainnet.',
      ],
    ),
    links: [],
  },
  'Dayzro': {
    screenshot: shot('dayzro'),
    problem: t(
      [
        'Small suppliers often sell on invoice terms. They deliver the goods, then wait 30, 60 or 90 days for the buyer to pay. Their cash is stuck in a document that only they and the buyer can see.',
        'Selling that invoice early means finding a financier, trusting a paper claim and paying whatever discount is offered. Nothing is shared between deals, so the buyer\'s record of paying on time does not travel with them.',
      ],
      [
        'Supplier kecil sering menjual dengan termin invoice. Mereka mengirim barang, lalu menunggu 30, 60, atau 90 hari sampai pembeli membayar. Uang tunai mereka tersangkut di dokumen yang hanya bisa dilihat oleh mereka dan pembeli.',
        'Menjual invoice itu lebih awal berarti mencari pemberi dana, memercayai klaim di atas kertas, dan menerima diskon berapa pun yang ditawarkan. Tidak ada yang dibagikan antar transaksi, sehingga rekam jejak pembeli yang membayar tepat waktu tidak ikut bersamanya.',
      ],
    ),
    howItWorks: t(
      [
        'A supplier issues an invoice in the DayzroRegistry contract on Arc. The buyer accepts it onchain with an EIP-712 signature (ERC-1271 for contract wallets). Once accepted, the invoice is an ERC-721 receivable, and DayzroRenderer draws its image as an onchain SVG.',
        'The supplier can sell the receivable to a DayzroFacility, where a financier has set a discount APR, a maximum tenor and per-buyer caps. The price is computed onchain and the supplier gets USDC in the same transaction. At maturity the buyer pays the contract and the money goes to the current holder. Each payment adds to the buyer\'s onchain record. There is no backend, only the contracts and a static frontend.',
      ],
      [
        'Supplier menerbitkan invoice di kontrak DayzroRegistry di Arc. Pembeli menyetujuinya onchain dengan tanda tangan EIP-712 (ERC-1271 untuk contract wallet). Setelah disetujui, invoice menjadi piutang ERC-721, dan DayzroRenderer menggambar gambarnya sebagai SVG onchain.',
        'Supplier bisa menjual piutang itu ke DayzroFacility, tempat seorang pemberi dana menetapkan APR diskon, tenor maksimum, dan batas per pembeli. Harga dihitung onchain dan supplier menerima USDC dalam transaksi yang sama. Saat jatuh tempo, pembeli membayar ke kontrak dan uangnya diteruskan ke pemegang saat ini. Setiap pembayaran menambah rekam jejak onchain pembeli. Tidak ada backend, hanya kontrak dan frontend statis.',
      ],
    ),
    whatIDid: t(
      [
        'Built the Next.js frontend: landing page, app shell, brand tokens, logo and footer.',
        'Built the invoice flow, with pages for creating an invoice and for each role to act on one (supplier, buyer, financier).',
        'Added the finance page for opening and managing facilities, the invoice list for an account, and the buyer profile with its payment record and guarantee.',
        'Wrote the wallet picker, contract ABIs and config, and a same-origin RPC relay so the app reads Arc through our own origin.',
        'Wrote the unit, fuzz, invariant and Arc mainnet fork tests, the deploy script, and ran the mainnet deployment.',
      ],
      [
        'Membangun frontend Next.js: landing page, app shell, brand token, logo, dan footer.',
        'Membangun alur invoice, dengan halaman untuk membuat invoice dan untuk tiap peran bertindak atasnya (supplier, pembeli, pemberi dana).',
        'Menambahkan halaman finance untuk membuka dan mengelola facility, daftar invoice untuk sebuah akun, dan profil pembeli dengan catatan pembayaran dan jaminannya.',
        'Menulis wallet picker, ABI dan konfigurasi kontrak, serta RPC relay same-origin agar aplikasi membaca Arc lewat origin kami sendiri.',
        'Menulis tes unit, fuzz, invariant, dan fork mainnet Arc, skrip deploy, dan menjalankan deployment mainnet.',
      ],
    ),
    links: [
      { label: t('Demo video', 'Video demo'), url: 'https://youtu.be/eUjfSbaLfh8' },
      { label: t('Contract', 'Kontrak'), url: 'https://explorer.arc.io/address/0x39cb24C0BacF217F20Db0D83650482B535dB1997' },
    ],
  },
  'Corolary': {
    screenshot: shot('corolary'),
    problem: t(
      [
        'DeFi asks for 150% to 200% collateral from everyone. A borrower who repaid 40 Aave loans over two years is treated the same as a wallet created five minutes ago.',
        'That history exists, but it is locked on another chain and cannot be proven where the borrower now stands. So reputation has no economic value.',
      ],
      [
        'DeFi meminta jaminan 150% sampai 200% dari semua orang. Peminjam yang sudah melunasi 40 pinjaman Aave selama dua tahun diperlakukan sama dengan wallet yang baru dibuat lima menit lalu.',
        'Riwayat itu ada, tetapi terkunci di chain lain dan tidak bisa dibuktikan di tempat peminjam berada sekarang. Akibatnya reputasi tidak punya nilai ekonomi.',
      ],
    ),
    howItWorks: t(
      [
        'A watcher follows Borrow, Repay and Liquidation events on Aave V3, SparkLend, Morpho Blue and Compound V3 on Ethereum mainnet. Once the block is attested by the Attestcoin Protocol, proofs are bought, batched up to 10 transactions, and submitted to FactRegistry on Creditcoin, which verifies them through the block prover precompile 0x0FD2. It also checks that the Ethereum transaction succeeded and came from a registered protocol address.',
        'CreditGraph turns the stored facts into a score from 0 to 1000, and every component points to specific facts. EfficiencyMarket uses the score tier to set the collateral ratio, from 150% down to 110% at a score of 800 or more. Loans stay over-collateralized. The deployment is on Creditcoin CC3 Testnet, and the market tokens there are testnet tokens.',
      ],
      [
        'Sebuah watcher mengikuti event Borrow, Repay, dan Liquidation di Aave V3, SparkLend, Morpho Blue, dan Compound V3 di Ethereum mainnet. Setelah blok di-attest oleh Attestcoin Protocol, proof dibeli, dikelompokkan hingga 10 transaksi, lalu dikirim ke FactRegistry di Creditcoin, yang memverifikasinya lewat precompile block prover 0x0FD2. Ia juga memeriksa bahwa transaksi Ethereum tersebut berhasil dan berasal dari alamat protokol yang terdaftar.',
        'CreditGraph mengubah fakta yang tersimpan menjadi skor 0 sampai 1000, dan setiap komponen menunjuk ke fakta tertentu. EfficiencyMarket memakai tier skor untuk menentukan rasio jaminan, dari 150% turun sampai 110% pada skor 800 ke atas. Pinjaman tetap over-collateralized. Deployment-nya ada di Creditcoin CC3 Testnet, dan token pasar di sana adalah token testnet.',
      ],
    ),
    whatIDid: t(
      [
        'Built the indexer that records proven facts, including batch splitting on HTTP 413, a dry-run through the read-only verify precompile, and a requeue command for failed events.',
        'Added API endpoints for indexer status and the running commit SHA.',
        'Built the animated landing page and web app polish with Next.js, GSAP and Lenis.',
        'Wrote the demo video script and the sixteen-slide pitch deck.',
      ],
      [
        'Membangun indexer yang mencatat fakta terbukti, termasuk pemecahan batch saat HTTP 413, dry-run lewat precompile verify read-only, dan perintah requeue untuk event yang gagal.',
        'Menambahkan endpoint API untuk status indexer dan commit SHA yang sedang berjalan.',
        'Membangun landing page beranimasi dan pemolesan aplikasi web dengan Next.js, GSAP, dan Lenis.',
        'Menulis naskah video demo dan pitch deck enam belas slide.',
      ],
    ),
    links: [
      { label: t('Contracts', 'Kontrak'), url: 'https://creditcoin-testnet.blockscout.com/address/0xF7283aDefb2801db75160A49dA2F7E5e8fDc36c5' },
    ],
  },
  'Cachet': {
    screenshot: shot('cachet'),
    problem: t(
      [
        'Digital work is easy to copy. A certificate of authenticity for it is usually just words. When the claim turns out to be wrong, nobody pays.',
        'The risk falls on the buyer, who has no way to check what a seller\'s claim is worth. AI agents that buy or license work have the same problem, and no human to ask.',
      ],
      [
        'Karya digital mudah disalin. Sertifikat keaslian untuknya biasanya cuma kata-kata. Ketika klaimnya ternyata salah, tidak ada yang bertanggung jawab membayar.',
        'Risikonya jatuh ke pembeli, yang tidak punya cara untuk menilai seberapa berharga klaim penjual. Agen AI yang membeli atau melisensikan karya menghadapi masalah yang sama, tanpa manusia yang bisa ditanya.',
      ],
    ),
    howItWorks: t(
      [
        'A creator registers a work with the Cachet gateway. An engine checks it against the registry with a four-hash perceptual ensemble and returns a first-seen verdict. If it is original, minting locks a fraud bond and a premium in the vault and issues an ERC-721 certificate on X Layer. Coverage starts only after an onchain waiting period. The certificate carries the guarantee, so when the work is sold the coverage moves with it.',
        'Anyone can challenge a certificate by posting a bond and evidence. A resolver rules after a public liveness window. If the challenge is upheld, the certificate is revoked and the vault pays the current holder. If not, the challenger\'s bond is slashed. AI agents use Cachet through an x402 pay-per-call API and an MCP server. The cert page is a static site that reads the chain directly.',
      ],
      [
        'Kreator mendaftarkan karya ke gateway Cachet. Sebuah engine memeriksanya terhadap registry dengan ensemble perceptual empat hash dan mengembalikan verdict first-seen. Jika karya itu orisinal, minting mengunci fraud bond dan premi di vault dan menerbitkan sertifikat ERC-721 di X Layer. Cakupan baru berlaku setelah masa tunggu onchain. Sertifikat membawa jaminannya, jadi saat karya dijual, cakupannya ikut berpindah.',
        'Siapa pun bisa menantang sertifikat dengan memasang bond dan bukti. Resolver memutuskan setelah jendela liveness publik. Jika tantangan dikabulkan, sertifikat dicabut dan vault membayar pemegang saat ini. Jika tidak, bond penantang di-slash. Agen AI memakai Cachet lewat API pay-per-call x402 dan server MCP. Halaman sertifikat adalah situs statis yang membaca chain secara langsung.',
      ],
    ),
    whatIDid: t(
      [
        'Wrote and hardened the Solidity contracts, closing two fund-drain gaps found in a cross-contract audit and adding parameter floors, set-once wiring and a cap on declared value.',
        'Fixed the coverage and bond gaps found before launch, so coverage is valued when a challenge opens and the challenge bond is earmarked.',
        'Deployed the core contracts to X Layer testnet and handed the ABIs and addresses to the backend side.',
        'Wrote the DemoFlow scripts that play a full mint, sale, challenge, ruling and payout on-chain, plus the resolver runbook.',
        'Built the public certificate page, which reads the chain directly and shows the artwork from an on-chain tokenURI, and wrote the submission README.',
      ],
      [
        'Menulis dan memperkuat smart contract Solidity, menutup dua celah pengurasan dana yang ditemukan dalam audit lintas kontrak serta menambahkan batas bawah parameter, wiring set-once, dan batas atas nilai yang dideklarasikan.',
        'Memperbaiki celah cakupan dan bond yang ditemukan sebelum peluncuran, sehingga cakupan dinilai saat tantangan dibuka dan bond tantangan dialokasikan khusus.',
        'Men-deploy kontrak inti ke X Layer testnet dan menyerahkan ABI serta alamatnya ke sisi backend.',
        'Menulis skrip DemoFlow yang memainkan seluruh alur mint, penjualan, tantangan, putusan, dan payout secara on-chain, plus runbook resolver.',
        'Membangun halaman sertifikat publik yang membaca chain langsung dan menampilkan karya dari tokenURI on-chain, dan menulis README untuk submission.',
      ],
    ),
    links: [
      { label: t('OKX.AI listing', 'Listing OKX.AI'), url: 'https://www.okx.ai/agents/7530' },
      { label: t('Launch post', 'Postingan peluncuran'), url: 'https://x.com/_halomsk/status/2081790095443796170' },
    ],
  },
  'SealedFi': {
    screenshot: shot('sealedfi'),
    problem: t(
      [
        'A strategist who runs a rule-based strategy on-chain usually has to publish it. Anyone can read the rules, thresholds and periods and copy them. Keeping the rules private means asking followers to trust the strategist\'s word.',
        'Followers who put money in have no contract-level limit on what the strategist can do with it. They rely on a promise about risk.',
      ],
      [
        'Strategist yang menjalankan strategi berbasis aturan di on-chain biasanya harus mempublikasikannya. Siapa pun bisa membaca aturan, threshold, dan periodenya lalu menyalinnya. Merahasiakan aturan berarti meminta follower memercayai omongan strategist.',
        'Follower yang menaruh uang tidak punya batas di level kontrak atas apa yang bisa dilakukan strategist dengan uang itu. Mereka hanya bergantung pada janji soal risiko.',
      ],
    ),
    howItWorks: t(
      [
        'The strategist sets immutable guardrails and writes a rule/v2 strategy for FXRP. The browser encrypts it to the active machine key registered in Flare\'s TEE manager. A public keeper asks the Flare Compute Extension to evaluate it. The extension reads FTSO prices and vault state, and signs an order only if the sealed rule matches. The keeper cannot choose the signal or withdraw funds.',
        'Anyone can relay the signed order to SealedVault on Coston2. The vault checks the machine signature, replay protection, halt state, asset pair, order size, cooldown and FTSO-referenced slippage before it trades. Followers hold vault shares, and the strategist must co-invest in proportion. Guardrails freeze after the first deposit. The README states that the strategy is sealed, but orders are public.',
      ],
      [
        'Strategist menetapkan guardrail yang immutable dan menulis strategi rule/v2 untuk FXRP. Browser mengenkripsinya ke machine key aktif yang terdaftar di TEE manager Flare. Keeper publik meminta Flare Compute Extension mengevaluasinya. Extension membaca harga FTSO dan state vault, lalu menandatangani order hanya jika aturan tersegel itu cocok. Keeper tidak bisa memilih sinyal atau menarik dana.',
        'Siapa pun bisa me-relay order bertanda tangan itu ke SealedVault di Coston2. Vault memeriksa tanda tangan mesin, proteksi replay, status halt, pasangan aset, ukuran order, cooldown, dan slippage berpatokan FTSO sebelum bertransaksi. Follower memegang share vault, dan strategist wajib ikut berinvestasi secara proporsional. Guardrail dibekukan setelah deposit pertama. README menyebutkan bahwa strateginya tersegel, tetapi order-nya publik.',
      ],
    ),
    whatIDid: t(
      [
        'Set up the project on Coston2: scaffolded the contracts, the Flare Compute Extension forked from fce-sign, and the frontend, with CI.',
        'Built the Next.js frontend, including the landing page and the app on separate domains, the vault list and detail pages with an NAV chart, and the create-vault and seal flow.',
        'Built the Check the Seal page with on-chain machine facts, and the follower views: positions, an honest withdraw screen, a buy-and-hold benchmark on the NAV chart and the strategist co-investment view.',
        'Implemented the strategy recovery after a TEE key rotation in the contracts and UI, and the performance fee with a high-water mark.',
        'Banned a stale TEE machine and added guards so it cannot recur, ran the live Coston2 deployment checks, and added frontend tests to CI.',
      ],
      [
        'Menyiapkan proyek di Coston2: scaffold kontrak, Flare Compute Extension yang di-fork dari fce-sign, dan frontend, lengkap dengan CI.',
        'Membangun frontend Next.js, termasuk landing page dan aplikasi di domain terpisah, halaman daftar dan detail vault dengan chart NAV, serta alur create-vault dan seal.',
        'Membangun halaman Check the Seal dengan fakta mesin on-chain, dan tampilan untuk follower: posisi, layar withdraw yang jujur, benchmark buy-and-hold di chart NAV, dan tampilan co-investment strategist.',
        'Mengimplementasikan pemulihan strategi setelah rotasi TEE key di kontrak dan UI, serta performance fee dengan high-water mark.',
        'Mem-ban mesin TEE yang basi dan menambahkan pengaman agar tidak terulang, menjalankan pengecekan deployment Coston2 yang live, dan menambahkan tes frontend ke CI.',
      ],
    ),
    links: [
      { label: t('Demo video', 'Video demo'), url: 'https://youtu.be/dqRv75noWgo' },
    ],
  },
  'Tanur': {
    screenshot: shot('tanur'),
    problem: t(
      [
        'Indonesia produces about half of the world\'s nickel, but the revenue from it is off-chain and closed to retail investors. You cannot buy a $100 stake in a nickel operation\'s revenue, and most Indonesians cannot hold a claim on their own country\'s main commodity.',
        'Tokenized real-world assets also tend to mean trusting the operator. Production numbers, yield math and compliance sit in a black box.',
      ],
      [
        'Indonesia menghasilkan sekitar separuh nikel dunia, tetapi pendapatannya ada di luar chain dan tertutup bagi investor ritel. Anda tidak bisa membeli saham senilai $100 dari pendapatan sebuah operasi nikel, dan kebanyakan orang Indonesia tidak bisa memegang klaim atas komoditas utama negerinya sendiri.',
        'Real-world asset yang ditokenisasi juga cenderung berarti harus memercayai operatornya. Angka produksi, perhitungan yield, dan kepatuhan berada dalam kotak hitam.',
      ],
    ),
    howItWorks: t(
      [
        'Tanur issues TANUR, a Stellar asset exposed through a Soroban SAC, as a royalty claim on gross nickel revenue. An oracle agent in Python reads LME, HPM (ESDM) and Antam data, cross-checks them, and runs a deterministic plausibility gate and then a Gemini reasoning gate. If both pass, it records the epoch in the TanurVault contract, which mints TANUR in the same transaction.',
        'A settlement keeper computes each epoch\'s royalty from on-chain data and builds pro-rata Merkle entitlements for KYC-verified holders. It funds the TanurYield contract with USDC. Holders claim with a Merkle proof, and the claim checks KYC in the Vault. KYC is an AUTH_REQUIRED trustline. Investors buy TANUR with USDC on the SDEX, and can withdraw to fiat through a SEP-24 anchor. It runs on Stellar testnet.',
      ],
      [
        'Tanur menerbitkan TANUR, aset Stellar yang diekspos lewat Soroban SAC, sebagai klaim royalti atas pendapatan kotor nikel. Agen oracle dalam Python membaca data LME, HPM (ESDM), dan Antam, mencocokkannya silang, lalu menjalankan gerbang plausibilitas deterministik dan kemudian gerbang penalaran Gemini. Jika keduanya lolos, agen mencatat epoch di kontrak TanurVault, yang mencetak TANUR dalam transaksi yang sama.',
        'Settlement keeper menghitung royalti tiap epoch dari data on-chain dan menyusun hak pro-rata berbasis Merkle untuk holder yang lolos KYC. Ia mendanai kontrak TanurYield dengan USDC. Holder mengklaim dengan Merkle proof, dan klaim itu memeriksa KYC di Vault. KYC berupa trustline AUTH_REQUIRED. Investor membeli TANUR dengan USDC di SDEX, dan bisa menarik ke fiat lewat anchor SEP-24. Berjalan di Stellar testnet.',
      ],
    ),
    whatIDid: t(
      [
        'Wrote the Soroban contracts TanurVault and TanurYield, including the move to Merkle-based claims and the 7-decimal TANUR mint.',
        'Built the oracle agent\'s plausibility gate and Gemini veto, and the settlement keeper that settles epochs and reprices the SDEX offer from real cash flow.',
        'Set up the reproducible-build CI for the contracts and the scheduled agent runs.',
        'Built the Next.js frontend with the investor dashboard, KYC, buy, claim and anchor withdraw views, and English and Indonesian translations.',
        'Designed the landing page, including the on-chain proof carousel, the FAQ section and the Tanur brand look.',
      ],
      [
        'Menulis kontrak Soroban TanurVault dan TanurYield, termasuk peralihan ke klaim berbasis Merkle dan minting TANUR 7 desimal.',
        'Membangun plausibility gate dan veto Gemini milik agen oracle, serta settlement keeper yang menyelesaikan epoch dan menyesuaikan ulang harga offer SDEX dari arus kas riil.',
        'Menyiapkan CI reproducible-build untuk kontrak dan eksekusi agen terjadwal.',
        'Membangun frontend Next.js dengan dashboard investor, tampilan KYC, beli, klaim, dan tarik via anchor, serta terjemahan bahasa Inggris dan Indonesia.',
        'Mendesain landing page, termasuk carousel bukti on-chain, bagian FAQ, dan tampilan brand Tanur.',
      ],
    ),
    links: [
      { label: t('Demo video', 'Video demo'), url: 'https://youtu.be/9o0gYBITld0' },
      { label: t('Contract', 'Kontrak'), url: 'https://stellar.expert/explorer/testnet/contract/CAAQKZFA6SLEGO6NIEFTATWSCS4VP464NA4BJJZFX53LQVUKDANMG2L7' },
    ],
  },
  'Traffic Volume Prediction': {
    problem: t(
      [
        'Traffic volume on a busy highway changes with the hour, the day of week, the month, the weather and holidays. Predicting it is a standard regression task, and simple models are easier to explain than complex ones.',
        'This project asks a narrow question: for Interstate 94 between Minneapolis and St Paul, how many vehicles pass per hour given the time, the weather and holidays?',
      ],
      [
        'Volume lalu lintas di jalan raya yang sibuk berubah menurut jam, hari dalam seminggu, bulan, cuaca, dan hari libur. Memprediksinya adalah tugas regresi standar, dan model sederhana lebih mudah dijelaskan daripada model kompleks.',
        'Proyek ini mengajukan pertanyaan yang sempit: untuk Interstate 94 antara Minneapolis dan St Paul, berapa kendaraan yang lewat per jam berdasarkan waktu, cuaca, dan hari libur?',
      ],
    ),
    howItWorks: t(
      [
        'The data is the UCI Metro Interstate Traffic Volume set, 48,204 hourly rows from 2012 to 2018, loaded with ucimlrepo in a Colab notebook. I cleaned bad temperature values, extracted hour, day of week and month, one-hot encoded the categories (68 features after encoding) and standardized the features.',
        'The regressor is written by hand instead of using scikit-learn. A function computes the Euclidean distance, another finds the k nearest training rows by sorting, and the prediction is an inverse-distance weighted average of their traffic volumes. I tuned k over 1 to 15 and chose k=3. The README reports a mean absolute error of about 500 vehicles per hour and an RMSE of about 750, with a 5-fold cross validation range of 450 to 600.',
      ],
      [
        'Datanya adalah dataset UCI Metro Interstate Traffic Volume, 48.204 baris per jam dari 2012 sampai 2018, dimuat dengan ucimlrepo di notebook Colab. Saya membersihkan nilai suhu yang salah, mengekstrak jam, hari dalam seminggu, dan bulan, melakukan one-hot encoding pada kategori (68 fitur setelah encoding), dan menstandarisasi fitur.',
        'Regressor-nya ditulis sendiri tanpa scikit-learn. Satu fungsi menghitung jarak Euclidean, satu lagi mencari k baris latih terdekat dengan mengurutkan, dan prediksinya adalah rata-rata berbobot inverse-distance dari volume lalu lintas baris-baris itu. Saya menyetel k dari 1 sampai 15 dan memilih k=3. README melaporkan mean absolute error sekitar 500 kendaraan per jam dan RMSE sekitar 750, dengan rentang cross validation 5-fold 450 sampai 600.',
      ],
    ),
    whatIDid: t(
      [
        'Prepared the data: cleaned anomalies, extracted time features, one-hot encoded categories and standardized the features.',
        'Explored the data to see how hour, day, month and weather relate to traffic volume.',
        'Implemented the Euclidean distance, nearest neighbor search and inverse-distance weighting from scratch in NumPy.',
        'Tuned k, evaluated with MAE, RMSE and 5-fold cross validation, and tested the pipeline on October 2018 data held outside the training set.',
        'Documented the method, results and limitations in the README.',
      ],
      [
        'Menyiapkan data: membersihkan anomali, mengekstrak fitur waktu, one-hot encoding kategori, dan menstandarisasi fitur.',
        'Mengeksplorasi data untuk melihat hubungan jam, hari, bulan, dan cuaca dengan volume lalu lintas.',
        'Mengimplementasikan jarak Euclidean, pencarian tetangga terdekat, dan pembobotan inverse-distance dari nol di NumPy.',
        'Menyetel k, mengevaluasi dengan MAE, RMSE, dan cross validation 5-fold, serta menguji pipeline pada data Oktober 2018 yang disisihkan dari data latih.',
        'Mendokumentasikan metode, hasil, dan keterbatasannya di README.',
      ],
    ),
    links: [],
  },
  'Laporin Aja!': {
    screenshot: shot('laporinaja'),
    problem: t(
      [
        'Complaints about local public services in Indonesia are hard to file and hard to follow. A citizen often has to know which agency to approach and gets no clear way to see what happened to the report afterwards.',
        'Laporin Aja! is a public complaint platform for Indonesian citizens. It gives them one place to file a report, track it with a code and back reports from other people.',
      ],
      [
        'Keluhan soal layanan publik daerah di Indonesia sulit diajukan dan sulit dipantau. Warga sering harus tahu instansi mana yang didatangi dan tidak punya cara jelas untuk melihat perkembangan laporannya.',
        'Laporin Aja! adalah platform pengaduan publik untuk warga Indonesia. Platform ini menyediakan satu tempat untuk membuat laporan, melacaknya dengan kode, dan mendukung laporan dari orang lain.',
      ],
    ),
    howItWorks: t(
      [
        'Laporin Aja! is a single-page React 19 app built with Vite, React Router, and Tailwind CSS, deployed on Vercel. A citizen fills in a form with a title, a description, and a location chosen step by step from province, city and district. They pick the agency the report is meant for, for example the regional police or the local government, and can attach a PNG, JPG or PDF as evidence.',
        'Each report can be followed on a tracking page by entering a report code, and reports can be filed without logging in. Other citizens can browse reports and upvote them, which gives the most shared problems more visibility. There are separate login and registration pages for people who want an account.',
      ],
      [
        'Laporin Aja! adalah aplikasi React 19 single-page yang dibangun dengan Vite, React Router, dan Tailwind CSS, di-deploy di Vercel. Warga mengisi formulir berisi judul, deskripsi, dan lokasi yang dipilih bertahap dari provinsi, kota, dan kecamatan. Mereka memilih instansi tujuan laporan, misalnya kepolisian daerah atau pemerintah daerah, dan bisa melampirkan PNG, JPG, atau PDF sebagai bukti.',
        'Setiap laporan bisa diikuti di halaman pelacakan dengan memasukkan kode laporan, dan laporan bisa dibuat tanpa login. Warga lain bisa menelusuri laporan dan meng-upvote-nya, sehingga masalah yang paling banyak dirasakan lebih terlihat. Ada halaman login dan registrasi terpisah bagi yang ingin punya akun.',
      ],
    ),
    whatIDid: t(
      [
        'Built the landing page and the home page.',
        'Added the page that lets citizens file a report without logging in.',
        'Wrote the report form, including the province, city and district selectors, the target agency choice and file upload fields.',
        'Built the tracking page that finds a report by its code.',
      ],
      [
        'Membangun landing page dan halaman beranda.',
        'Menambahkan halaman yang memungkinkan warga membuat laporan tanpa login.',
        'Menulis formulir laporan, termasuk pemilih provinsi, kota, dan kecamatan, pilihan instansi tujuan, dan kolom unggah file.',
        'Membangun halaman pelacakan yang mencari laporan berdasarkan kodenya.',
      ],
    ),
    links: [],
  },
}
