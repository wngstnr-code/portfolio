// The folders of the Projects window, in this order. Each project picks its folder with `topic` in profile.ts.
import type { FolderBadge } from '../components/icons.tsx'
import { t } from '../i18n.ts'
import { projects, type Project } from './profile.ts'
import { when } from './timeline.ts'

export type FolderInfo = {
  // Shown name of the folder (translated)
  name: string
  // English name, matches Project.topic in profile.ts
  topic: string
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
    name: t('Tokenized stocks', 'Saham Tokenisasi'),
    topic: 'Tokenized stocks',
    badge: 'chart',
    blurb: t(
      'Tokenized stocks trade on-chain around the clock, but the real market closes every night and every weekend. Each of these takes on a different side of that gap.',
      'Saham tokenisasi diperdagangkan on-chain nonstop, tapi pasar aslinya tutup setiap malam dan akhir pekan. Tiap proyek di sini menangani sisi yang berbeda dari celah itu.',
    ),
    story: t(
      [
        'Tokenized stocks are shares of real companies, wrapped as tokens. On-chain they trade around the clock, but the price they follow only moves while the US market is open. Every night and every weekend there is a gap: the token keeps trading, the reference price stands still, and when the market reopens it can jump.',
        'That gap is where people get hurt. A loan that looks safe on Friday can be underwater on Monday, and a trade made in the middle of the night has no fair price to compare against. Between August and October 2026 I took on this problem four times, on four different chains, each time from a different side.',
      ],
      [
        'Saham tokenisasi adalah saham perusahaan sungguhan yang dibungkus jadi token. On-chain sahamnya diperdagangkan nonstop, tapi harga yang diikutinya hanya bergerak saat pasar AS buka. Setiap malam dan setiap akhir pekan ada celah: token terus diperdagangkan, harga acuan diam di tempat, dan saat pasar buka lagi harganya bisa melompat.',
        'Celah itulah yang merugikan orang. Pinjaman yang tampak aman di hari Jumat bisa underwater di hari Senin, dan trade di tengah malam tidak punya harga wajar sebagai pembanding. Antara Agustus dan Oktober 2026 saya menggarap masalah ini empat kali, di empat chain berbeda, tiap kali dari sisi yang berbeda.',
      ],
    ),
    angles: {
      Reckonz: t(
        'Pricing, on X Layer: a fair-value oracle that refuses to publish a price it cannot defend, and trades sized to what the pools can actually take.',
        'Harga, di X Layer: oracle fair-value yang menolak mempublikasikan harga yang tidak bisa dipertanggungjawabkan, dan trade yang ukurannya disesuaikan dengan kapasitas pool.',
      ),
      Nokturn: t(
        'Execution, on Robinhood Chain: orders cleared in batch auctions, with every fill published next to a venue baseline so traders can see the price they got.',
        'Eksekusi, di Robinhood Chain: order diselesaikan lewat batch auction, dengan setiap fill dipublikasikan di samping baseline venue agar trader bisa melihat harga yang didapat.',
      ),
      Halyard: t(
        'Borrowing, on BNB Chain: loans against bStocks on Venus get de-risked before the weekend close, in one atomic transaction.',
        'Peminjaman, di BNB Chain: pinjaman dengan jaminan bStock di Venus diturunkan risikonya sebelum penutupan akhir pekan, dalam satu transaksi atomik.',
      ),
      Levra: t(
        'The whole account, on Monad: long, short and lending in one place, with risk limits that tighten before the market closes.',
        'Seluruh akun, di Monad: long, short, dan lending di satu tempat, dengan batas risiko yang diperketat sebelum pasar tutup.',
      ),
    },
    closing: t(
      'Looking back, all four come down to the same question: what is a fair price while the real market is closed, and who pays when the answer is wrong?',
      'Kalau dilihat lagi, keempatnya bermuara pada pertanyaan yang sama: berapa harga yang wajar saat pasar asli tutup, dan siapa yang menanggung kalau jawabannya salah?',
    ),
  },
  {
    name: t('Proof & trust', 'Bukti & Kepercayaan'),
    topic: 'Proof & trust',
    badge: 'shield',
    blurb: t(
      "Claims that usually ask you to take someone's word for it, turned into something you can check on-chain: compliance, originality, a sealed strategy, a credit history and a dApp's own history.",
      'Klaim yang biasanya meminta kamu percaya begitu saja, diubah jadi sesuatu yang bisa dicek on-chain: kepatuhan, orisinalitas, strategi tersegel, riwayat kredit, dan riwayat sebuah dApp.',
    ),
    story: t(
      [
        "A lot of systems still run on someone's word: a PDF certificate, a claim that a work is original, a strategist promising to follow the rules, a credit history nobody outside one chain can see, an indexer database every dApp has to trust. These five projects each take one of those promises and turn it into something anyone can check on-chain.",
        'They use different tools to get there, from attestations and bonds to trusted hardware, block proofs and history checked row by row against the chain. The idea behind them is the same: trust the proof, not the person making the claim.',
      ],
      [
        'Banyak sistem masih berjalan dengan mengandalkan omongan seseorang: sertifikat PDF, klaim bahwa sebuah karya orisinal, strategist yang berjanji mengikuti aturan, riwayat kredit yang tidak bisa dilihat siapa pun di luar satu chain, database indexer yang harus dipercaya setiap dApp. Kelima proyek ini masing-masing mengambil satu janji semacam itu dan mengubahnya jadi sesuatu yang bisa dicek siapa pun on-chain.',
        'Alat yang dipakai berbeda-beda, dari atestasi dan bond sampai hardware tepercaya, block proof, dan riwayat yang dicek baris demi baris ke chain-nya. Gagasan di baliknya sama: percayai buktinya, bukan orang yang membuat klaim.',
      ],
    ),
    angles: {
      SealedFi: t(
        'A trading strategy that stays secret inside a trusted execution environment, while the vault on Flare checks every order it signs against guardrails set in advance.',
        'Strategi trading yang tetap rahasia di dalam trusted execution environment, sementara vault di Flare memeriksa setiap order yang ditandatanganinya terhadap batasan yang sudah ditetapkan.',
      ),
      Cachet: t(
        'Originality certificates for digital work, backed by a bond: if the work turns out to be a copy, the current holder gets paid.',
        'Sertifikat orisinalitas untuk karya digital, didukung bond: kalau karyanya ternyata tiruan, pemegang saat ini yang dibayar.',
      ),
      Corolary: t(
        'Real Aave repayments on Ethereum, proven on Creditcoin and turned into a credit score that lowers the collateral a borrower needs.',
        'Pelunasan Aave nyata di Ethereum, dibuktikan di Creditcoin dan diubah jadi skor kredit yang menurunkan jaminan yang dibutuhkan peminjam.',
      ),
      Snitch: t(
        'EUDR compliance attestations on Base that revoke themselves when new satellite alerts contradict the evidence.',
        'Atestasi kepatuhan EUDR di Base yang mencabut dirinya sendiri saat peringatan satelit baru bertentangan dengan buktinya.',
      ),
      Potluck: t(
        'On-chain history for any dApp with no indexer server: stored on Portaldot, and checked in the browser against the chain it came from, down to every balance.',
        'Riwayat on-chain untuk dApp apa pun tanpa server indexer: disimpan di Portaldot, dan dicek di browser langsung ke chain asalnya, sampai ke setiap saldo.',
      ),
    },
  },
  {
    name: t('Community apps', 'Aplikasi Komunitas'),
    topic: 'Community apps',
    badge: 'people',
    blurb: t(
      'Apps for everyday people: football tournaments, an arcade game, a way to report public problems and memecoins that do not leave their holders behind.',
      'Aplikasi untuk orang sehari-hari: turnamen sepak bola, game arcade, cara melaporkan masalah publik, dan memecoin yang tidak meninggalkan holder-nya.',
    ),
    story: t(
      [
        'Not everything I build is for traders. These four are for everyday people: amateur football teams, players looking for a quick game, citizens who want a public problem fixed, and memecoin holders who do not want to be the last one out.',
        'They are also where my competition story started. Laporin Aja! was my first real competition, at GEMASTIK XVIII. PassChick won my first hackathon at Monad Blitz Jogja, and Tarkam became my biggest win so far a few months later.',
      ],
      [
        'Tidak semua yang saya buat ditujukan untuk trader. Keempat proyek ini untuk orang sehari-hari: tim sepak bola amatir, pemain yang mencari game singkat, warga yang ingin masalah publik diselesaikan, dan holder memecoin yang tidak mau jadi yang terakhir keluar.',
        'Di sinilah juga cerita kompetisi saya dimulai. Laporin Aja! adalah kompetisi sungguhan pertama saya, di GEMASTIK XVIII. PassChick memenangkan hackathon pertama saya di Monad Blitz Jogja, dan Tarkam menjadi kemenangan terbesar saya sejauh ini beberapa bulan kemudian.',
      ],
    ),
    angles: {
      'Laporin Aja!': t(
        'A place for citizens to report public problems, track them with a code and upvote the ones that matter most. I built the frontend.',
        'Tempat warga melaporkan masalah publik, memantaunya dengan kode, dan memberi upvote pada yang paling penting. Saya membuat frontend-nya.',
      ),
      PassChick: t(
        'A chicken-crossing crash game on Celo, where a Trust Passport keeps bots out and the backend signs every result for on-chain settlement.',
        'Game crash ayam menyeberang jalan di Celo, di mana Trust Passport menjaga bot tetap di luar dan backend menandatangani setiap hasil untuk settlement on-chain.',
      ),
      Tarkam: t(
        'Prize money for grassroots football tournaments, held in an escrow contract the organizer cannot withdraw from.',
        'Uang hadiah turnamen sepak bola akar rumput, disimpan di contract escrow yang tidak bisa ditarik oleh panitia.',
      ),
      Ejecto: t(
        'Memecoins on NEAR with an ejection seat: when a coin dies, every holder exits together at one fair split, and the most loyal get paid from its fund.',
        'Memecoin di NEAR dengan kursi lontar: saat sebuah koin mati, semua holder keluar bersama dengan pembagian yang adil, dan yang paling setia dibayar dari dananya.',
      ),
    },
  },
  {
    name: t('Real-world assets', 'Aset Dunia Nyata'),
    topic: 'Real-world assets',
    badge: 'gold',
    blurb: t(
      'Bringing real cash flows on-chain: unpaid invoices and Indonesian nickel revenue.',
      'Membawa arus kas nyata ke on-chain: invoice yang belum dibayar dan pendapatan nikel Indonesia.',
    ),
    story: t(
      [
        'Some useful money is stuck off-chain: an invoice that will only be paid in 60 days, or revenue from nickel production that ordinary people cannot buy a piece of. These two projects bring that kind of cash flow on-chain, so it can be sold, split and checked.',
        'Both pay out in USDC, and both keep the numbers that matter on-chain where anyone can read them.',
      ],
      [
        'Sebagian uang yang berguna terjebak off-chain: invoice yang baru dibayar 60 hari lagi, atau pendapatan produksi nikel yang tidak bisa dibeli sebagian kecilnya oleh orang biasa. Kedua proyek ini membawa arus kas semacam itu ke on-chain, sehingga bisa dijual, dipecah, dan diperiksa.',
        'Keduanya membayar dalam USDC, dan keduanya menyimpan angka-angka penting on-chain agar bisa dibaca siapa pun.',
      ],
    ),
    angles: {
      Tanur: t(
        'A claim on Indonesian nickel revenue on Stellar, paid out in USDC, with an AI oracle that checks production data before it reaches the chain.',
        'Klaim atas pendapatan nikel Indonesia di Stellar, dibayar dalam USDC, dengan oracle AI yang memeriksa data produksi sebelum sampai ke chain.',
      ),
      Dayzro: t(
        'Invoices the buyer has accepted become receivables on Arc that a supplier can sell for USDC on day zero.',
        'Invoice yang sudah diterima pembeli menjadi piutang di Arc yang bisa dijual supplier seharga USDC di hari pertama.',
      ),
    },
  },
  {
    name: t('Machine learning', 'Machine Learning'),
    topic: 'Machine learning',
    badge: 'network',
    blurb: t(
      'Models built from scratch to understand how they work, not just how to call them.',
      'Model yang dibangun dari nol untuk memahami cara kerjanya, bukan sekadar cara memanggilnya.',
    ),
    story: t(
      [
        'Before most of my hackathon work, I spent time on the basics of machine learning. This project was about understanding a model by writing it myself instead of importing it from a library.',
      ],
      [
        'Sebelum sebagian besar pekerjaan hackathon saya, saya meluangkan waktu untuk dasar-dasar machine learning. Proyek ini tentang memahami sebuah model dengan menulisnya sendiri, bukan mengimpornya dari library.',
      ],
    ),
    angles: {
      'Traffic Volume Prediction': t(
        'A weighted k-nearest neighbors regressor written from scratch in NumPy, predicting hourly traffic on Interstate 94 from the time, the weather and holidays.',
        'Regressor k-nearest neighbors berbobot yang ditulis dari nol dengan NumPy, memprediksi lalu lintas per jam di Interstate 94 dari waktu, cuaca, dan hari libur.',
      ),
    },
  },
]

export type Folder = FolderInfo & { items: Project[] }

// Inside a folder, projects go in the order I built them.
// profile.ts lists newer projects first, so within the same month the later entry is the older one.
export const folders: Folder[] = projectFolders.map((f) => ({
  ...f,
  items: projects
    .filter((p) => p.topic === f.topic)
    .sort((a, b) => when(a.date) - when(b.date) || projects.indexOf(b) - projects.indexOf(a)),
}))
export const folderOf = (p: Project) => folders.find((f) => f.items.includes(p))!
