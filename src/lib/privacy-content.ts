export const PRIVACY_PATH = "/privasi";
export const PRIVACY_EMAIL = "x@sigitadi.id";
export const PRIVACY_UPDATED_ID = "23 Desember 2026";
export const PRIVACY_UPDATED_EN = "23 December 2026";

export interface PrivacySection {
  titleId: string;
  titleEn: string;
  bodyId: string[];
  bodyEn: string[];
}

export const PRIVACY_INTRO_ID =
  "Halaman ini menjelaskan data apa yang diproses saat Anda mengunjungi sigitadi.id, untuk apa data itu dipakai, dan bagaimana menghubungi saya soal privasi. Saya berusaha mengumpulkan sesedikit mungkin data dan tidak menjual data pengunjung.";
export const PRIVACY_INTRO_EN =
  "This page explains what data is processed when you visit sigitadi.id, why it is used, and how to contact me about privacy. I aim to collect as little data as possible and I do not sell visitor data.";

export const PRIVACY_SECTIONS: PrivacySection[] = [
  {
    titleId: "Analitik kunjungan dan klik",
    titleEn: "Visit and click analytics",
    bodyId: [
      "Situs ini mencatat kunjungan dan klik berarti secara mandiri (tanpa Google Analytics) untuk memahami halaman mana yang dibaca manusia dan mana yang hanya diakses otomasi seperti crawler. Catatan dapat berisi halaman yang dibuka, halaman perujuk, jenis perangkat, browser, sistem operasi, jenis koneksi, negara/kota perkiraan, dan jaringan/penyedia internet.",
      "Alamat IP tidak disimpan mentah; IP diubah menjadi hash bersalt sebelum disimpan. Kunjungan dan klik dipisahkan menjadi manusia, otomasi, dan belum jelas agar angka pengunjung tidak dibesar-besarkan oleh bot. Klik yang dicatat misalnya tombol Beli di toko, tautan konsultasi/email layanan, dan klik lanjut dari artikel. Klik adalah tanda minat, bukan bukti penjualan.",
    ],
    bodyEn: [
      "This site records visits and meaningful clicks itself (without Google Analytics) to understand which pages are read by people and which are only accessed by automation such as crawlers. A record may contain the page opened, the referring page, device type, browser, operating system, connection type, approximate country/city, and network/internet provider.",
      "IP addresses are not stored raw; an IP is turned into a salted hash before storage. Visits and clicks are separated into human, automation, and unclear so visitor numbers are not inflated by bots. Recorded clicks include Buy buttons in the shop, service consultation/email links, and onward clicks from articles. A click signals interest, not proof of a sale.",
    ],
  },
  {
    titleId: "Formulir kontak",
    titleEn: "Contact form",
    bodyId: [
      "Jika Anda mengirim formulir kontak, nama, alamat email, subjek, dan isi pesan yang Anda tulis diteruskan ke email pemilik situs agar saya bisa membalas. Jangan kirim kata sandi, kode OTP, atau data rahasia lain lewat formulir ini.",
      "Pesan dipakai untuk menanggapi pertanyaan atau kebutuhan yang Anda sampaikan, bukan untuk dijual atau dibagikan sebagai daftar pemasaran.",
    ],
    bodyEn: [
      "If you submit the contact form, the name, email address, subject, and message you write are forwarded to the site owner's email so I can reply. Do not send passwords, one-time codes, or other secrets through this form.",
      "Messages are used to respond to your question or request, not sold or shared as a marketing list.",
    ],
  },
  {
    titleId: "RetroBOT dan Terminal",
    titleEn: "RetroBOT and Terminal",
    bodyId: [
      "Pertanyaan yang Anda ajukan ke RetroBOT atau Terminal dan jawaban bot dapat dicatat untuk memeriksa jawaban yang meleset, mengenali salah ketik, dan memperbaiki pengetahuan bot dari isi publik situs ini. Sebelum disimpan, alamat email, nomor telepon, nomor invoice, dan rangkaian angka panjang dimasker, dan alamat IP hanya disimpan sebagai hash.",
      "Log tanya-jawab bot disimpan paling lama 90 hari. Tetap hindari memasukkan data pribadi atau rahasia ke pertanyaan bot; bot ini menjawab dari isi sigitadi.id, bukan tempat konsultasi rahasia.",
    ],
    bodyEn: [
      "Questions you ask RetroBOT or Terminal and the bot's answers may be recorded to review missed answers, recognise typos, and improve the bot's knowledge from this site's public content. Before storage, email addresses, phone numbers, invoice numbers, and long digit sequences are masked, and IP addresses are stored only as a hash.",
      "Bot question-and-answer logs are kept for at most 90 days. Still avoid entering personal or secret data into bot questions; the bot answers from sigitadi.id content and is not a confidential consultation channel.",
    ],
  },
  {
    titleId: "Tautan afiliasi di toko",
    titleEn: "Affiliate links in the shop",
    bodyId: [
      "Sebagian produk di toko adalah rekomendasi afiliasi. Tombol Beli membuka situs partner; transaksi, pembayaran, dan data yang Anda berikan di sana mengikuti kebijakan privasi partner tersebut. Saya dapat menerima komisi dari pembelian lewat tautan afiliasi, tanpa tambahan biaya untuk Anda dari sisi saya.",
      "Klik tombol Beli dapat tercatat di analitik situs ini sebagai tanda minat per produk, seperti dijelaskan di bagian analitik.",
    ],
    bodyEn: [
      "Some shop products are affiliate recommendations. The Buy button opens the partner's site; transactions, payments, and data you provide there follow that partner's privacy policy. I may receive a commission from purchases through affiliate links, at no extra cost to you from my side.",
      "Buy-button clicks may be recorded in this site's analytics as a per-product interest signal, as described in the analytics section.",
    ],
  },
  {
    titleId: "Cookie dan penyimpanan lokal",
    titleEn: "Cookies and local storage",
    bodyId: [
      "Situs ini memakai cookie dan penyimpanan lokal/session browser seperlunya untuk fungsi situs, misalnya mengingat bahasa, tema, suara, posisi bagian terakhir, isi keranjang, penutupan sapaan bot, dan mencegah pencatatan analitik berulang dalam satu sesi. Penyimpanan ini berada di browser Anda dan dapat Anda hapus lewat pengaturan browser.",
      "Cookie juga dapat dipakai untuk sesi login admin dan keamanan formulir. Situs ini tidak memakai cookie iklan pihak ketiga untuk melacak Anda di situs lain.",
    ],
    bodyEn: [
      "This site uses cookies and browser local/session storage only as needed for site functions, such as remembering language, theme, sound, last section position, cart contents, bot greeting dismissal, and avoiding repeated analytics recording within a session. This storage lives in your browser and can be cleared in your browser settings.",
      "Cookies may also be used for admin sign-in sessions and form security. This site does not use third-party advertising cookies to track you across other sites.",
    ],
  },
  {
    titleId: "Search Console dan mesin pencari",
    titleEn: "Search Console and search engines",
    bodyId: [
      "Sebagai pemilik situs, saya dapat membaca data Google Search Console properti sigitadi.id dengan izin baca saja (read-only), misalnya kata pencarian, tayangan, klik, dan status indeks halaman. Data itu adalah laporan agregat dari Google untuk pemilik situs, bukan daftar identitas pengunjung.",
      "Mesin pencari dan crawler lain dapat mengakses halaman publik situs ini sesuai robots.txt dan sitemap yang diterbitkan.",
    ],
    bodyEn: [
      "As the site owner, I may read Google Search Console data for the sigitadi.id property with read-only permission, such as search queries, impressions, clicks, and page index status. That is aggregate reporting from Google for the site owner, not a list of visitor identities.",
      "Search engines and other crawlers may access this site's public pages according to the published robots.txt and sitemap.",
    ],
  },
  {
    titleId: "Data tidak dijual dan hak Anda",
    titleEn: "Data is not sold, and your rights",
    bodyId: [
      "Data pengunjung tidak dijual. Data hanya diproses untuk menjalankan situs, membalas pesan, memahami minat pembaca, memperbaiki bot, dan menjaga keamanan, termasuk melalui penyedia layanan yang diperlukan untuk hosting, pengiriman email, dan keamanan situs.",
      "Anda dapat meminta penjelasan, perbaikan, atau penghapusan data pribadi yang Anda kirimkan, misalnya lewat formulir kontak, dengan menghubungi saya. Saya akan menanggapi permintaan yang wajar dan dapat diverifikasi.",
    ],
    bodyEn: [
      "Visitor data is not sold. Data is processed only to run the site, reply to messages, understand reader interest, improve the bot, and maintain security, including through service providers needed for hosting, email delivery, and site security.",
      "You may ask for an explanation, correction, or deletion of personal data you submitted, for example through the contact form, by contacting me. I will respond to reasonable, verifiable requests.",
    ],
  },
  {
    titleId: "Perubahan halaman ini",
    titleEn: "Changes to this page",
    bodyId: [
      "Halaman ini diperbarui bila cara situs memproses data berubah. Tanggal pembaruan terakhir ditampilkan di bagian atas halaman.",
    ],
    bodyEn: [
      "This page is updated when the way the site processes data changes. The last updated date is shown at the top of the page.",
    ],
  },
];
