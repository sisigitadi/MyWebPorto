import type { ProductData } from "@/lib/dummy-data";

const DISCLOSURE =
  "\n\nLink afiliasi — belum saya uji sendiri; saya bisa menerima komisi tanpa biaya tambahan untuk Anda.";

export const CODE_PRODUCTS: ProductData[] = [
  {
    id: "affiliate-infory",
    slug: "infory",
    title: "Infory",
    titleEn: "Infory",
    description:
      "Punya ide konten tapi bingung menyusun tampilannya? Infory membantu mengubah topik menjadi infografis, poster, quote, dan visual story yang siap diposting. Struktur isi, pilihan template dan gaya visual, sampai caption untuk berbagai platform disiapkan dalam satu alur, jadi Anda tidak mulai dari halaman kosong.\n\nMode hybrid-nya menggabungkan gambar AI dengan teks overlay agar tulisan pada visual lebih rapi dan minim typo. Hasilnya bisa diunduh sebagai PNG untuk media sosial, blog, presentasi, atau materi edukasi. Cocok untuk UMKM, kreator, dan pendidik yang rutin membuat konten visual; hasil AI tetap perlu ditinjau sebelum dipublikasikan." +
      DISCLOSURE,
    descriptionEn:
      "Turn a content idea into an infographic, poster, quote, or visual story without starting from a blank page. Infory prepares the content structure, templates, visual styles, and platform-ready captions in one flow. Its hybrid mode combines AI imagery with text overlays for cleaner, typo-resistant visuals, then exports a PNG for social media, blogs, presentations, or education. AI output still needs human review before posting. Affiliate link — I have not tested this myself and may earn a commission at no extra cost to you.",
    priceFormatted: "Rp97.000 sekali bayar",
    priceLabelEn: "Rp97,000 one-time payment",
    priceAmount: 97000,
    badge: "Rekomendasi afiliasi — belum saya uji sendiri",
    badgeEn: "Affiliate recommendation — not tested by me yet",
    category: "AI Tools",
    stock: null,
    gallery: [],
    thumbnailUrl:
      "https://sigitadi.id/images/products/infory.svg",
    ctaUrl: "https://member.affiliateaja.com/aff/70741/13565/",
    purchaseType: "affiliate",
    customButtonLabel: "Beli",
    seoContent: {
      headline: "Infory: Ubah Ide Menjadi Infografis dan Konten Visual Siap Posting",
      headlineEn: "Infory: Turn Ideas into Infographics and Ready-to-Post Visuals",
      metaTitle: "Infory — Tools AI Infografis untuk UMKM dan Kreator",
      metaDescription: "Infory membantu UMKM dan kreator mengubah ide menjadi infografis, poster, dan caption siap posting dengan template visual dan teks overlay minim typo.",
      imageAlt: "Tampilan Infory, tools AI untuk membuat infografis dan konten visual UMKM",
      imageAltEn: "Infory AI tool for creating infographics and visual content",
      intro: [
        "Konten visual yang bagus biasanya mentok di dua hal: menyusun isi agar mudah dipahami, lalu membuatnya terlihat rapi. Infory dirancang untuk memperpendek dua pekerjaan itu. Anda mulai dari topik atau ide, memilih arah template dan gaya, lalu menyempurnakan struktur isi sebelum visual diunduh.",
        "Nilai praktisnya bukan sekadar gambar hasil AI. Caption untuk platform yang berbeda membantu satu ide dipakai ulang tanpa menulis dari nol setiap kali. Untuk toko kecil, misalnya, satu topik edukasi bisa menjadi infografis Instagram, visual pendukung blog, dan bahan presentasi dengan pesan yang tetap konsisten."
      ],
      introEn: [
        "Good visual content usually stalls on structure and polish. Infory shortens both: start with a topic, choose a template direction, refine the content structure, then export the visual.",
        "Its captions also help reuse one idea across platforms, so a small business can turn one educational topic into social, blog, and presentation assets without rewriting everything."
      ],
      useCases: ["UMKM yang rutin mengedukasi calon pembeli lewat infografis dan poster", "Kreator yang mengubah satu ide menjadi beberapa format visual", "Pendidik atau trainer yang butuh visual ringkas untuk materi", "Tim kecil tanpa desainer khusus untuk konten harian"],
      useCasesEn: ["Small businesses publishing educational infographics", "Creators repurposing one idea into several visual formats", "Educators who need concise teaching visuals", "Small teams without a dedicated designer"],
      features: ["Struktur isi dibantu AI dari topik atau ide awal", "Pilihan template dan gaya visual untuk infografis, poster, quote, dan story", "Mode hybrid gambar AI dengan teks overlay agar tulisan lebih rapi", "Caption siap sesuaikan untuk berbagai platform", "Unduh PNG untuk media sosial, blog, presentasi, dan edukasi"],
      featuresEn: ["AI-assisted content structure from a topic", "Templates for infographics, posters, quotes, and stories", "Hybrid AI imagery with text overlays", "Platform-ready captions", "PNG export for social, blogs, presentations, and education"],
      limitations: ["Saya belum menguji Infory sendiri; halaman ini rekomendasi afiliasi, bukan review hasil pemakaian", "Teks, angka, dan klaim pada visual tetap wajib diperiksa manusia sebelum posting", "Hasil template tidak menggantikan identitas visual dan arahan brand yang matang", "Harga, fitur, akses, dan refund mengikuti halaman resmi penjual partner"],
      limitationsEn: ["I have not tested Infory myself; this is an affiliate recommendation, not a hands-on review", "Check all text, numbers, and claims before posting", "Templates do not replace a mature brand identity", "Price, features, access, and refunds follow the partner seller"],
      faqs: [
        { q: "Infory cocok untuk siapa?", a: "UMKM, kreator, pendidik, dan tim kecil yang sering membuat infografis atau poster tetapi tidak punya desainer khusus." },
        { q: "Apakah hasil Infory bisa langsung diposting?", a: "Bisa diunduh sebagai PNG, tetapi tulisan, angka, dan klaimnya tetap perlu ditinjau dulu. Mode hybrid membantu teks lebih rapi, bukan menjamin bebas kesalahan." },
        { q: "Apakah ini produk Sigit?", a: "Bukan. Infory dibuat dan didukung penjual partner; tombol beli membuka toko online partner melalui link afiliasi." }
      ],
      faqsEn: [
        { q: "Who is Infory for?", a: "Small businesses, creators, educators, and small teams that publish infographics or posters without a dedicated designer." },
        { q: "Can I post the result immediately?", a: "You can export a PNG, but review text, numbers, and claims first. Hybrid mode improves layout; it does not guarantee error-free output." },
        { q: "Is this Sigit's product?", a: "No. Infory is made and supported by the partner seller, and the buy button opens the partner store through an affiliate link." }
      ],
      internalLinks: [
        { href: "/otomasi-workflow-ai", label: "otomasi workflow konten AI untuk bisnis", labelEn: "AI workflow automation for business" },
        { href: "/artikel/prompt-engineering-untuk-kerja-kantor", label: "cara menulis prompt untuk kerja kantor", labelEn: "prompt engineering for office work" }
      ],
    },
    published: true,
    order: 101,
  },
  {
    id: "affiliate-visualads-ai",
    slug: "visualads-ai",
    title: "VisualAds AI",
    titleEn: "VisualAds AI",
    description:
      "Materi iklan sering mentok bukan di produknya, tapi di hook, copy, dan konsep visualnya. VisualAds AI membantu menyusun semuanya dari informasi atau foto produk: angle promosi, hook, copy iklan, konsep banner, script video pendek, storyboard, sampai prompt gambar dan video yang siap dieksekusi.\n\nEnam modulnya bisa dipakai dari HP maupun laptop, termasuk studio iklan untuk menyiapkan adegan dan model visual. Cocok untuk UMKM, seller, dan affiliate yang sering membuat materi promosi tetapi tidak punya tim kreatif khusus. Gambar dan video final tetap dibuat dengan tools pilihan Anda, dan hasilnya perlu dicek sebelum iklan tayang." +
      DISCLOSURE,
    descriptionEn:
      "Build the creative side of a promo from product information or photos: angles, hooks, ad copy, banner concepts, short-video scripts, storyboards, and ready-to-run image and video prompts. Its six modules work on phone or laptop, including an ad studio for planning scenes and visual models. Final images and videos are still made with your chosen tools, and every result should be checked before an ad goes live. Affiliate link — I have not tested this myself and may earn a commission at no extra cost to you.",
    priceFormatted: "Rp97.000 sekali bayar",
    priceLabelEn: "Rp97,000 one-time payment",
    priceAmount: 97000,
    badge: "Rekomendasi afiliasi — belum saya uji sendiri",
    badgeEn: "Affiliate recommendation — not tested by me yet",
    category: "AI Tools",
    stock: null,
    gallery: [],
    thumbnailUrl:
      "https://sigitadi.id/images/products/visualads-ai.svg",
    ctaUrl: "https://member.affiliateaja.com/aff/70741/14402/",
    purchaseType: "affiliate",
    customButtonLabel: "Beli",
    seoContent: {
      headline: "VisualAds AI: Susun Hook, Copy, Banner, dan Script Iklan dari Foto Produk",
      headlineEn: "VisualAds AI: Build Hooks, Ad Copy, Banners, and Video Scripts from Product Photos",
      metaTitle: "VisualAds AI — Tools AI Materi Iklan untuk UMKM dan Seller",
      metaDescription: "VisualAds AI membantu UMKM dan seller menyusun angle, hook, copy, banner, script video pendek, storyboard, dan prompt visual dari foto produk.",
      imageAlt: "Tampilan VisualAds AI, tools AI untuk menyusun materi iklan UMKM dan seller",
      imageAltEn: "VisualAds AI tool for building ad creative for small businesses and sellers",
      intro: [
        "Iklan yang lemah sering bukan karena produknya buruk, melainkan karena sudut promosinya datar: hook tidak berhenti di mata, copy mengulang fitur, dan visualnya tidak punya cerita. VisualAds AI membantu menyusun bahan kreatif itu dari informasi atau foto produk sebelum Anda masuk ke tools produksi.",
        "Alurnya berguna untuk pengujian cepat. Satu produk bisa dicoba dengan beberapa angle dan hook, lalu dipilih yang paling masuk akal untuk audiensnya. Dengan begitu, keputusan iklan tidak hanya bergantung pada satu versi materi yang dibuat terburu-buru."
      ],
      introEn: [
        "Weak ads often fail on angle, hook, and story rather than the product itself. VisualAds AI helps prepare those creative ingredients from product information or photos before production.",
        "That makes fast testing easier: try several angles and hooks for one product, then choose the version that fits the audience instead of relying on a single rushed draft."
      ],
      useCases: ["Seller yang sering berganti materi promosi untuk produk yang sama", "UMKM tanpa tim kreatif yang butuh konsep banner dan video pendek", "Affiliate yang menyiapkan angle dan script sebelum produksi konten", "Tim kecil yang ingin menguji beberapa hook sebelum iklan tayang"],
      useCasesEn: ["Sellers refreshing promo creative for the same product", "Small businesses without a creative team", "Affiliates preparing angles and scripts before production", "Small teams testing several hooks before launching ads"],
      features: ["Angle promosi dan hook dari informasi atau foto produk", "Copy iklan dan konsep banner siap disempurnakan", "Script video pendek dan storyboard adegan", "Prompt gambar dan video untuk tools produksi pilihan Anda", "Enam modul yang bisa dipakai dari HP maupun laptop"],
      featuresEn: ["Promo angles and hooks from product details or photos", "Ad copy and banner concepts", "Short-video scripts and storyboards", "Image and video prompts for your chosen production tools", "Six modules usable on phone or laptop"],
      limitations: ["Saya belum menguji VisualAds AI sendiri; halaman ini rekomendasi afiliasi, bukan review hasil pemakaian", "Gambar dan video final tetap dibuat dengan tools pilihan Anda", "Klaim produk, harga, dan janji hasil harus diperiksa agar tidak menyesatkan pembeli", "Harga, fitur, akses, dan refund mengikuti halaman resmi penjual partner"],
      limitationsEn: ["I have not tested VisualAds AI myself; this is an affiliate recommendation, not a hands-on review", "Final images and videos are made with your chosen tools", "Check product claims and promises so ads do not mislead buyers", "Price, features, access, and refunds follow the partner seller"],
      faqs: [
        { q: "VisualAds AI menghasilkan video final?", a: "Fokusnya menyiapkan angle, hook, copy, storyboard, dan prompt. Gambar atau video final tetap dibuat dengan tools produksi pilihan Anda." },
        { q: "Cocok untuk seller pemula?", a: "Cocok bila Anda sudah punya foto dan informasi produk, tetapi kesulitan menentukan hook, copy, dan konsep visual iklannya." },
        { q: "Apakah ini produk Sigit?", a: "Bukan. VisualAds AI dibuat dan didukung penjual partner; tombol beli membuka toko online partner melalui link afiliasi." },
        { q: "Apakah materi iklannya menjamin penjualan?", a: "Tidak. Materi yang lebih rapi membantu pengujian, tetapi penjualan tetap dipengaruhi produk, harga, audiens, dan penawaran." }
      ],
      faqsEn: [
        { q: "Does VisualAds AI produce the final video?", a: "It prepares angles, hooks, copy, storyboards, and prompts. Final images or videos are made with your chosen production tools." },
        { q: "Is it suitable for beginner sellers?", a: "Yes, if you already have product photos and details but struggle with hooks, copy, and visual concepts." },
        { q: "Is this Sigit's product?", a: "No. VisualAds AI is made and supported by the partner seller, and the buy button opens the partner store through an affiliate link." },
        { q: "Does better creative guarantee sales?", a: "No. It helps testing, but sales still depend on the product, price, audience, and offer." }
      ],
      internalLinks: [
        { href: "/otomasi-workflow-ai", label: "otomasi workflow AI untuk promosi bisnis", labelEn: "AI workflow automation for business promotion" },
        { href: "/artikel/chatbot-whatsapp-ai-untuk-umkm-cara-kerja-batasan", label: "chatbot WhatsApp AI untuk UMKM dan batasannya", labelEn: "WhatsApp AI chatbots for small businesses" }
      ],
    },
    published: true,
    order: 102,
  },
  {
    id: "affiliate-onenesia-vps-nextgen-4gb",
    slug: "vps-nextgen-4gb-singapura-onenesia",
    title: "VPS NextGen 4 GB Singapura",
    titleEn: "VPS NextGen 4 GB Singapura",
    description:
      "Butuh server sendiri untuk website, API, bot, atau automation, tetapi shared hosting sudah terasa sempit? VPS NextGen 4 GB Singapura via Onenesia memberi ruang kerja terpisah dengan RAM DDR4 4 GB, prosesor AMD EPYC Milan berbasis Zen 3, dan storage NVMe. Lokasi Singapura membuatnya relevan untuk pengguna Indonesia yang membutuhkan latensi regional rendah tanpa mengelola server fisik sendiri.\n\nAkses root memberi kendali untuk memilih sistem operasi, memasang panel, menjalankan Docker, database, worker, atau layanan latar sesuai kebutuhan. Partner juga menyebut snapshot, backup otomatis, dual-stack IPv4/IPv6, dan perlindungan DDoS regional. Fitur, harga akhir, garansi, refund, dan ketentuan layanan mengikuti halaman partner; tanyakan detail yang belum tertulis kepada CS Onenesia sebelum membeli." +
      DISCLOSURE,
    descriptionEn:
      "Need your own server for a website, API, bot, or automation when shared hosting feels too small? The VPS NextGen 4 GB Singapura via Onenesia provides 4 GB of DDR4 RAM, an AMD EPYC Milan Zen 3 processor, and NVMe storage in Singapore, a useful regional location for Indonesian users. Root access lets you choose the operating system and run a panel, Docker, databases, workers, or background services. The partner also lists snapshots, automatic backups, dual-stack IPv4/IPv6, and regional DDoS protection. Features, final price, warranty, refunds, and service terms follow the partner page; ask Onenesia support about anything not stated there before buying. Affiliate link — I have not tested this myself and may earn a commission at no extra cost to you.",
    priceFormatted: "Rp6.000.000 sekali bayar",
    priceLabelEn: "Rp6,000,000 one-time payment",
    priceAmount: 6000000,
    badge: "Rekomendasi afiliasi — belum saya uji sendiri",
    badgeEn: "Affiliate recommendation — not tested by me yet",
    category: "Server",
    stock: null,
    gallery: [],
    thumbnailUrl:
      "https://sigitadi.id/images/products/vps-nextgen-4gb-singapura-onenesia.svg",
    ctaUrl: "https://member.onenesia.com/aff/2321/4921/",
    purchaseType: "affiliate",
    customButtonLabel: "Beli",
    seoContent: {
      headline: "VPS NextGen 4 GB Singapura: Server AMD EPYC Milan untuk Web App dan Automation",
      headlineEn: "VPS NextGen 4 GB Singapura: AMD EPYC Milan Server for Web Apps and Automation",
      metaTitle: "VPS NextGen 4 GB Singapura via Onenesia — AMD EPYC Milan, NVMe, Root Access",
      metaDescription: "VPS 4 GB di Singapura dengan AMD EPYC Milan, storage NVMe, dan root access untuk website, web app, API, bot, dan automation. Detail garansi di halaman partner.",
      imageAlt: "Tampilan VPS NextGen 4 GB Singapura via Onenesia, server AMD EPYC Milan dengan storage NVMe",
      imageAltEn: "VPS NextGen 4 GB Singapura via Onenesia, AMD EPYC Milan server with NVMe storage",
      intro: [
        "VPS sering dipilih bukan karena website sudah besar, melainkan karena kebutuhan teknisnya mulai spesifik: aplikasi membutuhkan proses background, webhook harus selalu siap menerima data, atau automation perlu berjalan terjadwal tanpa bergantung pada komputer pribadi. Di titik itu, kendali atas lingkungan server menjadi lebih penting daripada panel hosting yang serba dibatasi.",
        "Dengan RAM DDR4 4 GB, prosesor AMD EPYC Milan Zen 3, dan storage NVMe di Singapura, paket ini memberi ruang untuk menyusun stack mengikuti kebutuhan proyek: web server, database, runtime aplikasi, reverse proxy, dan monitoring dapat dipisahkan dengan lebih rapi. Fleksibilitas root access membantu pengujian dan deployment, tetapi keamanan, update sistem, backup, dan pemantauan resource tetap menjadi tanggung jawab pengelola server."
      ],
      introEn: [
        "A VPS becomes useful when a project needs specific server configuration, background processes, webhooks, or scheduled automation that must keep running without depending on a personal computer. At that point, control over the server environment matters more than a restricted shared-hosting panel.",
        "With 4 GB of DDR4 RAM, an AMD EPYC Milan Zen 3 processor, and NVMe storage in Singapore, this package lets you arrange the web server, database, runtime, reverse proxy, and monitoring stack around the project. Root access helps deployment and testing, while updates, security hardening, backups, and resource monitoring remain the server administrator's responsibility."
      ],
      useCases: ["Web app, API, dan dashboard yang membutuhkan konfigurasi server sendiri", "Bot, worker, scheduler, dan automation yang berjalan terus", "Website bisnis yang mulai membutuhkan resource lebih stabil daripada shared hosting", "Developer atau agency yang mengelola beberapa layanan kecil dalam satu server"],
      useCasesEn: ["Web applications, APIs, and dashboards that need custom server configuration", "Bots, workers, schedulers, and automation that run continuously", "Business websites that need more stable resources than shared hosting", "Developers or agencies managing several small services on one server"],
      features: ["RAM DDR4 4 GB untuk aplikasi, database, dan proses latar", "AMD EPYC Milan Zen 3 untuk beban komputasi dan query database", "Storage NVMe untuk akses file dan database yang responsif", "Root access untuk instalasi OS, panel, Docker, dan stack pilihan", "Lokasi Singapura untuk akses regional ke pengguna Indonesia", "Snapshot, backup, IPv4/IPv6, dan perlindungan DDoS sesuai keterangan partner"],
      featuresEn: ["4 GB of DDR4 RAM for applications, databases, and background processes", "AMD EPYC Milan Zen 3 for compute and database workloads", "NVMe storage for responsive file and database access", "Root access to install an OS, panel, Docker, and your chosen stack", "Singapore location for regional access from Indonesia", "Snapshots, backups, IPv4/IPv6, and DDoS protection as stated by the partner"],
      limitations: ["Saya belum menguji VPS ini sendiri; halaman ini rekomendasi afiliasi, bukan review hasil pemakaian", "Root access berarti pembeli bertanggung jawab atas keamanan, update, backup aplikasi, dan konfigurasi server", "Kapasitas 4 GB tetap perlu dihitung terhadap aplikasi, database, cache, dan trafik yang akan dijalankan", "Harga, fitur, garansi, refund, dan ketentuan lain mengikuti halaman partner; tanyakan kepada CS Onenesia bila ada bagian yang belum jelas"],
      limitationsEn: ["I have not tested this VPS myself; this is an affiliate recommendation, not a hands-on review", "Root access means the buyer is responsible for security, updates, application backups, and server configuration", "The 4 GB capacity still needs sizing against the application, database, cache, and traffic you plan to run", "Price, features, warranty, refunds, and other terms follow the partner page; ask Onenesia support about anything unclear"],
      faqs: [
        { q: "VPS ini cocok untuk apa?", a: "Website, web app, API, bot, worker, dan automation yang membutuhkan kendali server lebih besar daripada shared hosting." },
        { q: "Apakah panel hosting sudah termasuk?", a: "Jangan berasumsi. Root access memungkinkan instalasi panel pilihan, tetapi isi paket dan lisensi panel harus dicek di halaman partner atau ditanyakan ke CS Onenesia." },
        { q: "Siapa yang menjelaskan garansi dan ketentuan layanan?", a: "Onenesia sebagai partner penjual. Baca keterangan garansi di halaman partner dan tanyakan ke CS mereka sebelum checkout bila masih ada yang belum jelas." },
        { q: "Apakah ini produk Sigit?", a: "Bukan. VPS ini disediakan dan didukung oleh Onenesia; tombol beli membuka toko online partner melalui link afiliasi." }
      ],
      faqsEn: [
        { q: "What is this VPS suitable for?", a: "Websites, web applications, APIs, bots, workers, and automation that need more server control than shared hosting." },
        { q: "Is a hosting panel included?", a: "Do not assume so. Root access lets you install a panel of your choice, but package contents and panel licensing must be checked on the partner page or with Onenesia support." },
        { q: "Who explains the warranty and service terms?", a: "Onenesia, as the selling partner. Read the warranty details on the partner page and ask their support team before checkout if anything remains unclear." },
        { q: "Is this Sigit's product?", a: "No. This VPS is provided and supported by Onenesia, and the buy button opens the partner store through an affiliate link." }
      ],
      internalLinks: [
        { href: "/pembuatan-web-app", label: "pembuatan aplikasi web yang siap di-deploy ke server", labelEn: "web application development ready to deploy" },
        { href: "/audit-keamanan-website", label: "audit keamanan website dan server sebelum go-live", labelEn: "website and server security audit before go-live" }
      ],
    },
    published: true,
    order: 103,
  },
  {
    id: "affiliate-onenesia-vps-nextgen-2gb",
    slug: "vps-nextgen-2gb-singapura-onenesia",
    title: "VPS NextGen 2 GB Singapura",
    titleEn: "VPS NextGen 2 GB Singapura",
    description:
      "Tidak semua proyek butuh server besar. Website bisnis, landing page dengan backend ringan, bot, atau automation terjadwal sering cukup berjalan di VPS 2 GB, asal stack-nya ramping dan tidak dipaksa menampung database serta cache yang berat sekaligus. VPS NextGen 2 GB Singapura via Onenesia memberi RAM DDR4 2 GB, 1 core AMD EPYC Milan Zen 3, storage NVMe 10 GB, dan lokasi Singapura yang dekat secara regional untuk pengguna Indonesia.\n\nAkses root membuat Anda bebas memilih sistem operasi dan menyusun layanan sendiri: web server, runtime aplikasi, worker, atau scheduler. Partner juga menyediakan video panduan untuk membantu penyiapan awal, bandwidth 1 TB, dan perlindungan DDoS regional. Spesifikasi paket, fitur, harga akhir, garansi, refund, dan ketentuan layanan mengikuti halaman partner; tanyakan detail yang belum tertulis kepada CS Onenesia sebelum membeli." +
      DISCLOSURE,
    descriptionEn:
      "Not every project needs a large server. A business website, a landing page with a light backend, a bot, or scheduled automation can run well on a 2 GB VPS when the stack stays lean. The VPS NextGen 2 GB Singapura via Onenesia provides 2 GB of DDR4 RAM, 1 AMD EPYC Milan Zen 3 core, 10 GB of NVMe storage, and a Singapore location that is regionally close for Indonesian users. Root access lets you choose the operating system and arrange your own web server, runtime, worker, or scheduler, and the partner provides setup guide videos, 1 TB of bandwidth, and regional DDoS protection. Package specifications, features, final price, warranty, refunds, and service terms follow the partner page; ask Onenesia support about anything not stated there before buying. Affiliate link — I have not tested this myself and may earn a commission at no extra cost to you.",
    priceFormatted: "Rp4.000.000 sekali bayar",
    priceLabelEn: "Rp4,000,000 one-time payment",
    priceAmount: 4000000,
    badge: "Rekomendasi afiliasi — belum saya uji sendiri",
    badgeEn: "Affiliate recommendation — not tested by me yet",
    category: "Server",
    stock: null,
    gallery: [],
    thumbnailUrl:
      "https://sigitadi.id/images/products/vps-nextgen-2gb-singapura-onenesia.svg",
    ctaUrl: "https://member.onenesia.com/aff/2321/4916/",
    purchaseType: "affiliate",
    customButtonLabel: "Beli",
    seoContent: {
      headline: "VPS NextGen 2 GB Singapura: Server Ringan untuk Website, Bot, dan Automation",
      headlineEn: "VPS NextGen 2 GB Singapura: Light Server for Websites, Bots, and Automation",
      metaTitle: "VPS NextGen 2 GB Singapura via Onenesia — NVMe dan Root Access",
      metaDescription: "VPS 2 GB di Singapura dengan storage NVMe dan root access untuk website, bot, worker, dan automation ringan. Detail garansi di halaman partner.",
      imageAlt: "Tampilan VPS NextGen 2 GB Singapura via Onenesia, server virtual dengan storage NVMe",
      imageAltEn: "VPS NextGen 2 GB Singapura via Onenesia, virtual server with NVMe storage",
      intro: [
        "Shared hosting terasa cukup sampai kebutuhan mulai spesifik: cron harus jalan tepat waktu, webhook tidak boleh tidur, atau aplikasi butuh runtime yang tidak disediakan panel. Pada titik itu VPS kecil sering lebih masuk akal daripada naik ke paket hosting yang lebih mahal tetapi tetap dibatasi.",
        "Kapasitas 2 GB menuntut disiplin: pilih stack yang ringan, batasi proses yang berjalan bersamaan, dan pantau pemakaian memori sejak awal. Sebagai gantinya, Anda mendapat kendali penuh atas konfigurasi server di lokasi Singapura, dengan storage NVMe 10 GB yang membantu akses file dan database kecil tetap responsif."
      ],
      introEn: [
        "Shared hosting works until requirements turn specific: cron jobs must run on time, webhooks must stay awake, or an application needs a runtime the panel does not provide. A small VPS is often the sensible next step instead of a pricier but still restricted hosting plan.",
        "A 2 GB capacity demands discipline: keep the stack light, limit concurrent processes, and watch memory use from the start. In return you get full control over server configuration in Singapore, with 10 GB of NVMe storage keeping file and small-database access responsive."
      ],
      useCases: ["Website bisnis dan landing page dengan backend ringan", "Bot, worker, dan automation terjadwal berskala kecil", "API ringan dan webhook yang harus selalu siap menerima data", "Developer yang butuh server uji atau staging terpisah"],
      useCasesEn: ["Business websites and landing pages with a light backend", "Small-scale bots, workers, and scheduled automation", "Light APIs and webhooks that must stay ready to receive data", "Developers who need a separate test or staging server"],
      features: ["RAM DDR4 2 GB dan 1 core AMD EPYC Milan Zen 3 untuk website dan aplikasi ringan", "Storage NVMe 10 GB untuk akses file dan database kecil yang responsif", "Root access untuk instalasi OS, panel, Docker, dan stack pilihan", "Lokasi Singapura dengan bandwidth 1 TB untuk akses regional ke pengguna Indonesia", "Perlindungan DDoS regional sesuai keterangan partner", "Video panduan dari partner untuk membantu penyiapan awal"],
      featuresEn: ["2 GB of DDR4 RAM and 1 AMD EPYC Milan Zen 3 core for websites and light applications", "10 GB of NVMe storage for responsive file and small-database access", "Root access to install an OS, panel, Docker, and your chosen stack", "Singapore location with 1 TB of bandwidth for regional access from Indonesia", "Regional DDoS protection as stated by the partner", "Partner setup guide videos to help with initial configuration"],
      limitations: ["Saya belum menguji VPS ini sendiri; halaman ini rekomendasi afiliasi, bukan review hasil pemakaian", "RAM 2 GB dan storage 10 GB cepat sempit bila aplikasi, database, dan cache berat dijalankan bersamaan; hitung kebutuhan sebelum membeli", "Root access berarti pembeli bertanggung jawab atas keamanan, update, backup aplikasi, dan konfigurasi server", "Harga, fitur, garansi, refund, dan ketentuan lain mengikuti halaman partner; tanyakan kepada CS Onenesia bila ada bagian yang belum jelas"],
      limitationsEn: ["I have not tested this VPS myself; this is an affiliate recommendation, not a hands-on review", "2 GB of RAM and 10 GB of storage fill quickly when a heavy application, database, and cache run together; size your needs before buying", "Root access means the buyer is responsible for security, updates, application backups, and server configuration", "Price, features, warranty, refunds, and other terms follow the partner page; ask Onenesia support about anything unclear"],
      faqs: [
        { q: "VPS 2 GB cukup untuk apa?", a: "Website bisnis, backend ringan, bot, worker, dan automation kecil dengan stack yang ramping. Untuk database atau trafik yang lebih berat, pertimbangkan kapasitas yang lebih besar." },
        { q: "Apa bedanya dengan paket 4 GB?", a: "Kapasitas RAM-nya separuh, jadi ruang untuk aplikasi, database, dan cache lebih sempit. Paket 2 GB cocok untuk beban ringan; 4 GB lebih lega untuk beberapa layanan sekaligus." },
        { q: "Siapa yang menjelaskan garansi dan ketentuan layanan?", a: "Onenesia sebagai partner penjual. Baca keterangan garansi di halaman partner dan tanyakan ke CS mereka sebelum checkout bila masih ada yang belum jelas." },
        { q: "Apakah ini produk Sigit?", a: "Bukan. VPS ini disediakan dan didukung oleh Onenesia; tombol beli membuka toko online partner melalui link afiliasi." }
      ],
      faqsEn: [
        { q: "What is a 2 GB VPS enough for?", a: "Business websites, light backends, bots, workers, and small automation with a lean stack. For heavier databases or traffic, consider a larger capacity." },
        { q: "How does it differ from the 4 GB package?", a: "It has half the RAM, so there is less room for the application, database, and cache together. The 2 GB package suits light workloads; 4 GB is more comfortable for several services at once." },
        { q: "Who explains the warranty and service terms?", a: "Onenesia, as the selling partner. Read the warranty details on the partner page and ask their support team before checkout if anything remains unclear." },
        { q: "Is this Sigit's product?", a: "No. This VPS is provided and supported by Onenesia, and the buy button opens the partner store through an affiliate link." }
      ],
      internalLinks: [
        { href: "/pembuatan-website", label: "pembuatan website bisnis yang siap di-hosting", labelEn: "business website development ready for hosting" },
        { href: "/artikel/n8n-self-host-aman-kredensial-api-key", label: "panduan keamanan kredensial n8n self-host", labelEn: "guide to securing self-hosted n8n credentials" }
      ],
    },
    published: true,
    order: 104,
  },
  {
    id: "affiliate-voicelab",
    slug: "voicelab-voice-over-ai",
    title: "VoiceLab",
    titleEn: "VoiceLab",
    description:
      "Video produk dan konten edukasi sering berhenti di satu pekerjaan yang terasa sepele: suara. Merekam voice-over sendiri butuh waktu, ruangan yang cukup senyap, dan pengulangan setiap kali skrip berubah. VoiceLab membantu membuat narasi dari teks, dengan pilihan suara dan logat Indonesia, gaya bicara, sampai tag ekspresi untuk jeda dan penekanan, sehingga draf suara bisa disiapkan tanpa studio rekaman.\n\nSelain teks, materi yang sudah Anda punya bisa jadi bahan narasi: deskripsi produk, gambar, artikel dari link, atau file PDF, DOCX, dan TXT. Ada juga dialog dua orang untuk format podcast, pengubah karakter suara dari rekaman, dan transkripsi audio menjadi teks plus file subtitle. Cocok untuk seller, kreator, dan pendidik yang rutin membuat video pendek atau materi belajar; hasil suara tetap perlu didengar ulang, dan lisensi serta ketentuan komersialnya mengikuti halaman penjual." +
      DISCLOSURE,
    descriptionEn:
      "Product videos and educational content often stall on one small job: the voice. Recording your own voice-over takes time, a quiet room, and a retake every time the script changes. VoiceLab helps turn text into narration with Indonesian voices and accents, speaking styles, and expression tags for pauses and emphasis, so a voice draft can be prepared without a recording studio. Product descriptions, images, article links, and PDF, DOCX, or TXT files can also become narration, alongside two-person podcast dialogues, voice character conversion, and audio transcription with subtitle files. Listen to every result before publishing, and check the seller page for licensing and commercial-use terms. Affiliate link — I have not tested this myself and may earn a commission at no extra cost to you.",
    priceFormatted: "Rp97.000 sekali bayar",
    priceLabelEn: "Rp97,000 one-time payment",
    priceAmount: 97000,
    badge: "Rekomendasi afiliasi — belum saya uji sendiri",
    badgeEn: "Affiliate recommendation — not tested by me yet",
    category: "AI Tools",
    stock: null,
    gallery: [],
    thumbnailUrl:
      "https://sigitadi.id/images/products/voicelab-voice-over-ai.svg",
    ctaUrl: "https://member.affiliateaja.com/aff/70741/12559/",
    purchaseType: "affiliate",
    customButtonLabel: "Beli",
    seoContent: {
      headline: "VoiceLab: Buat Voice-Over dan Narasi Bahasa Indonesia dari Teks",
      headlineEn: "VoiceLab: Create Indonesian Voice-Overs and Narration from Text",
      metaTitle: "VoiceLab — Tools AI Voice-Over Bahasa Indonesia untuk Kreator",
      metaDescription: "VoiceLab membantu seller dan kreator membuat voice-over dari teks, produk, gambar, dan file, lengkap dengan dialog podcast dan subtitle otomatis.",
      imageAlt: "Tampilan VoiceLab, tools AI untuk membuat voice-over dan narasi bahasa Indonesia",
      imageAltEn: "VoiceLab AI tool for creating Indonesian voice-overs and narration",
      intro: [
        "Banyak video bagus kehilangan penonton bukan karena gambarnya, melainkan karena suaranya tidak jelas, datar, atau tidak ada sama sekali. Sementara itu, menyewa pengisi suara untuk setiap revisi kecil terasa berat untuk toko dan kreator yang mengunggah konten hampir setiap hari. VoiceLab berada di celah itu: skrip yang sudah Anda tulis diubah menjadi narasi yang bisa langsung dipasang ke video.",
        "Nilai praktisnya ada pada variasi bahan masukannya. Satu deskripsi produk bisa menjadi narasi video jualan, satu artikel bisa menjadi versi audio, dan satu rekaman wawancara bisa ditranskripsikan menjadi teks plus subtitle. Dengan begitu, pekerjaan suara, teks, dan subtitle yang biasanya terpisah bisa disiapkan dalam satu alur, lalu Anda tinggal memeriksa hasil akhirnya sebelum tayang."
      ],
      introEn: [
        "Many good videos lose viewers because the voice is unclear, flat, or missing entirely, while hiring a voice actor for every small revision is heavy for sellers and creators who publish almost daily. VoiceLab fills that gap by turning a written script into narration ready to place on a video.",
        "Its practical value is the range of inputs. A product description can become sales-video narration, an article can become an audio version, and an interview recording can be transcribed into text plus subtitles, so voice, text, and subtitle work can be prepared in one flow before a final human check."
      ],
      useCases: ["Seller yang membuat video produk dan live-shopping tanpa rekaman suara sendiri", "Kreator video pendek yang sering mengganti skrip dan butuh narasi cepat", "Pendidik dan trainer yang mengubah materi tertulis menjadi audio belajar", "Podcaster pemula yang menyiapkan dialog dua orang dari skrip"],
      useCasesEn: ["Sellers making product videos without recording their own voice", "Short-video creators who revise scripts often and need fast narration", "Educators turning written material into learning audio", "Beginner podcasters preparing two-person dialogues from a script"],
      features: ["Text to Speech dengan pilihan suara dan logat Indonesia serta gaya bicara", "Tag ekspresi untuk jeda dan penekanan, skrip panjang digabung menjadi satu MP3", "Narasi dari deskripsi produk, gambar, link artikel, dan file PDF/DOCX/TXT", "Dialog podcast dua orang dan pengubah karakter suara dari rekaman", "Transkripsi audio menjadi teks dan file subtitle SRT, VTT, dan JSON", "Unduh MP3/WAV dan kamus pelafalan untuk nama brand dan singkatan"],
      featuresEn: ["Text to speech with Indonesian voices, accents, and speaking styles", "Expression tags for pauses and emphasis, long scripts merged into one MP3", "Narration from product descriptions, images, article links, and PDF/DOCX/TXT files", "Two-person podcast dialogues and voice character conversion from recordings", "Audio transcription into text and SRT, VTT, and JSON subtitle files", "MP3/WAV downloads and a pronunciation dictionary for brand names"],
      limitations: ["Saya belum menguji VoiceLab sendiri; halaman ini rekomendasi afiliasi, bukan review hasil pemakaian", "Pelafalan nama, angka, dan istilah khusus tetap harus didengar ulang sebelum video tayang", "Lisensi suara dan ketentuan penggunaan komersial mengikuti halaman penjual, baca sebelum memakai untuk iklan", "Harga, fitur, akses, dan refund mengikuti halaman resmi penjual partner"],
      limitationsEn: ["I have not tested VoiceLab myself; this is an affiliate recommendation, not a hands-on review", "Listen again for names, numbers, and special terms before the video goes live", "Voice licensing and commercial-use terms follow the seller page; read them before advertising use", "Price, features, access, and refunds follow the partner seller"],
      faqs: [
        { q: "VoiceLab cocok untuk siapa?", a: "Seller, kreator, pendidik, dan podcaster pemula yang butuh narasi dari teks atau materi yang sudah ada, tanpa merekam suara sendiri setiap kali skrip berubah." },
        { q: "Bahan apa saja yang bisa jadi narasi?", a: "Menurut penjual: teks, deskripsi produk, gambar, link artikel atau website, dan file PDF, DOCX, atau TXT. Audio juga bisa ditranskripsikan menjadi teks dan subtitle." },
        { q: "Apakah suara hasilnya boleh untuk keperluan komersial?", a: "Penjual menyatakan penggunaan komersial output tunduk pada ketentuan layanannya. Baca ketentuan itu di halaman penjual sebelum memakai hasilnya untuk iklan atau produk berbayar." },
        { q: "Apakah ini produk Sigit?", a: "Bukan. VoiceLab dibuat dan didukung penjual partner; tombol beli membuka toko online partner melalui link afiliasi." }
      ],
      faqsEn: [
        { q: "Who is VoiceLab for?", a: "Sellers, creators, educators, and beginner podcasters who need narration from text or existing material without recording their own voice for every script change." },
        { q: "What material can become narration?", a: "According to the seller: text, product descriptions, images, article or website links, and PDF, DOCX, or TXT files. Audio can also be transcribed into text and subtitles." },
        { q: "Can the voice output be used commercially?", a: "The seller states commercial use of output is subject to its service terms. Read those terms on the seller page before using results in ads or paid products." },
        { q: "Is this Sigit's product?", a: "No. VoiceLab is made and supported by the partner seller, and the buy button opens the partner store through an affiliate link." }
      ],
      internalLinks: [
        { href: "/integrasi-ai", label: "integrasi AI ke alur kerja konten dan bisnis", labelEn: "AI integration for content and business workflows" },
        { href: "/artikel/ai-agent-untuk-digital-entrepreneur", label: "AI agent untuk digital entrepreneur pemula", labelEn: "AI agents for beginner digital entrepreneurs" }
      ],
    },
    published: true,
    order: 105,
  },
  {
    id: "affiliate-photolab-ai",
    slug: "photolab-ai-foto-produk",
    title: "PhotoLab AI",
    titleEn: "PhotoLab AI",
    description:
      "Foto produk yang diambil seadanya sering membuat katalog terlihat kurang meyakinkan, padahal produknya sendiri bagus. Menyewa fotografer dan model untuk setiap varian juga tidak selalu masuk akal untuk toko kecil. PhotoLab AI membantu mengolah foto yang sudah ada menjadi visual promosi yang lebih rapi: mengganti latar dan pose, menghapus objek pengganggu, sampai menyiapkan gambar model dan poster dari foto produk.\n\nAlurnya berbasis web dari HP, tablet, atau laptop: unggah foto, pilih gaya, lalu generate. Selain foto produk, ada restorasi foto lama yang buram atau rusak, penggabungan beberapa foto, stiker dari foto, dan variasi logo. Cocok untuk seller dan UMKM yang rutin memperbarui materi promosi; hasil AI tetap bergantung pada foto awal dan layanan pihak ketiga, jadi periksa detail produk sebelum gambar dipakai berjualan." +
      DISCLOSURE,
    descriptionEn:
      "Casual product photos can make a catalog look unconvincing even when the product itself is good, and hiring a photographer and model for every variant rarely makes sense for a small store. PhotoLab AI helps turn existing photos into tidier promotional visuals: changing backgrounds and poses, removing distracting objects, and preparing model and poster images from a product photo. It runs on the web from a phone, tablet, or laptop: upload a photo, choose a style, then generate. It also covers restoring old or damaged photos, merging several photos, stickers from photos, and logo variations. Results still depend on the source photo and third-party AI services, so check product details before using an image to sell. Affiliate link — I have not tested this myself and may earn a commission at no extra cost to you.",
    priceFormatted: "Rp99.000 sekali bayar",
    priceLabelEn: "Rp99,000 one-time payment",
    priceAmount: 99000,
    badge: "Rekomendasi afiliasi — belum saya uji sendiri",
    badgeEn: "Affiliate recommendation — not tested by me yet",
    category: "AI Tools",
    stock: null,
    gallery: [],
    thumbnailUrl:
      "https://sigitadi.id/images/products/photolab-ai-foto-produk.svg",
    ctaUrl: "https://member.affiliateaja.com/aff/70741/12642/",
    purchaseType: "affiliate",
    customButtonLabel: "Beli",
    seoContent: {
      headline: "PhotoLab AI: Ubah Foto Produk Biasa Menjadi Visual Promosi yang Rapi",
      headlineEn: "PhotoLab AI: Turn Ordinary Product Photos into Tidy Promo Visuals",
      metaTitle: "PhotoLab AI — Tools AI Edit Foto Produk untuk UMKM dan Seller",
      metaDescription: "PhotoLab AI membantu UMKM dan seller mengolah foto produk menjadi visual promosi, poster, dan gambar model, plus restorasi foto lama dari browser.",
      imageAlt: "Tampilan PhotoLab AI, tools AI untuk mengedit foto produk dan visual promosi UMKM",
      imageAltEn: "PhotoLab AI tool for editing product photos and small-business promo visuals",
      intro: [
        "Di marketplace dan media sosial, pembeli menilai produk dari fotonya lebih dulu. Latar yang berantakan, cahaya yang tidak rata, atau sudut yang kurang pas bisa membuat produk bagus terlihat biasa saja. PhotoLab AI ditujukan untuk pekerjaan perbaikan visual seperti itu tanpa harus mengulang sesi foto dari awal setiap kali materi promosi berubah.",
        "Cara pakainya sederhana menurut penjual: unggah foto, pilih gaya atau jenis edit, lalu generate hasilnya di browser. Untuk seller, satu foto produk yang layak bisa dikembangkan menjadi beberapa kebutuhan sekaligus, misalnya visual katalog, poster promo, dan bahan konten, sambil tetap memeriksa apakah warna, bentuk, dan detail produknya masih jujur terhadap barang aslinya."
      ],
      introEn: [
        "On marketplaces and social media, buyers judge a product by its photo first. A messy background, uneven light, or an awkward angle can make a good product look ordinary. PhotoLab AI targets that visual cleanup work without repeating a full photo session every time promo material changes.",
        "According to the seller, the flow is simple: upload a photo, choose a style or edit type, then generate the result in the browser. One decent product photo can be developed into catalog visuals, promo posters, and content material, while you keep checking that color, shape, and product details stay honest to the real item."
      ],
      useCases: ["Seller marketplace yang memperbarui foto katalog tanpa sesi foto ulang", "UMKM yang butuh poster dan visual promo dari foto produk yang sudah ada", "Kreator yang membuat stiker, konten, dan variasi visual dari foto sendiri", "Keluarga atau arsip pribadi yang ingin merestorasi foto lama yang buram"],
      useCasesEn: ["Marketplace sellers refreshing catalog photos without a new photo session", "Small businesses needing posters and promo visuals from existing product photos", "Creators making stickers, content, and visual variations from their own photos", "Families restoring old, blurry photos from a personal archive"],
      features: ["Ganti latar, pose, ekspresi, dan sudut kamera dari foto yang diunggah", "Hapus objek pengganggu dan gabungkan beberapa foto menjadi satu gambar", "Gambar model dan virtual try-on untuk kebutuhan promosi fashion", "Poster dan visual produk dari foto plus deskripsi singkat, variasi logo", "Restorasi foto lama, buram, atau rusak dan stiker dari foto", "Berbasis web di HP, tablet, dan laptop tanpa instalasi menurut penjual"],
      featuresEn: ["Change background, pose, expression, and camera angle from an uploaded photo", "Remove distracting objects and merge several photos into one image", "Model images and virtual try-on for fashion promotion", "Posters and product visuals from a photo plus a short description, logo variations", "Restore old, blurry, or damaged photos and make stickers from photos", "Web-based on phone, tablet, and laptop with no installation, per the seller"],
      limitations: ["Saya belum menguji PhotoLab AI sendiri; halaman ini rekomendasi afiliasi, bukan review hasil pemakaian", "Hasil bergantung pada kualitas foto awal dan layanan AI pihak ketiga yang dipakai penjual", "Warna, bentuk, dan detail produk hasil edit wajib dibandingkan dengan barang asli agar tidak menyesatkan pembeli", "Harga, fitur, akses, dan refund mengikuti halaman resmi penjual partner"],
      limitationsEn: ["I have not tested PhotoLab AI myself; this is an affiliate recommendation, not a hands-on review", "Results depend on the source photo quality and the third-party AI services the seller uses", "Compare edited color, shape, and product details against the real item so buyers are not misled", "Price, features, access, and refunds follow the partner seller"],
      faqs: [
        { q: "PhotoLab AI cocok untuk siapa?", a: "Seller dan UMKM yang punya foto produk tetapi butuh visual katalog dan promo yang lebih rapi, kreator yang membuat variasi visual, dan siapa pun yang ingin merestorasi foto lama." },
        { q: "Apakah perlu menginstal aplikasi atau menyiapkan API key?", a: "Menurut penjual, PhotoLab AI berbasis web tanpa instalasi dan tanpa API key, memakai integrasi layanan AI pihak ketiga. Ketentuan aksesnya mengikuti halaman penjual." },
        { q: "Apakah hasil editnya selalu sama persis dengan produk asli?", a: "Tidak bisa dijamin. Hasil AI bisa mengubah detail kecil, jadi bandingkan warna, bentuk, dan tulisan pada gambar dengan produk aslinya sebelum dipakai berjualan." },
        { q: "Apakah ini produk Sigit?", a: "Bukan. PhotoLab AI dibuat dan didukung penjual partner; tombol beli membuka toko online partner melalui link afiliasi." }
      ],
      faqsEn: [
        { q: "Who is PhotoLab AI for?", a: "Sellers and small businesses that have product photos but need tidier catalog and promo visuals, creators making visual variations, and anyone restoring old photos." },
        { q: "Do I need to install an app or provide an API key?", a: "According to the seller, PhotoLab AI is web-based with no installation and no API key, using third-party AI service integration. Access terms follow the seller page." },
        { q: "Will edited results always match the real product exactly?", a: "That cannot be guaranteed. AI results can change small details, so compare color, shape, and text in the image against the real product before using it to sell." },
        { q: "Is this Sigit's product?", a: "No. PhotoLab AI is made and supported by the partner seller, and the buy button opens the partner store through an affiliate link." }
      ],
      internalLinks: [
        { href: "/pembuatan-website", label: "pembuatan website bisnis dengan visual produk yang rapi", labelEn: "business website development with tidy product visuals" },
        { href: "/artikel/membuat-gambar-di-gemini-panduan-teknis-integrasi-api", label: "panduan membuat gambar AI dengan Gemini", labelEn: "guide to creating AI images with Gemini" }
      ],
    },
    published: true,
    order: 106,
  },
  {
    id: "affiliate-storyframe-ai",
    slug: "storyframe-ai-video-narasi",
    title: "StoryFrame AI",
    titleEn: "StoryFrame AI",
    description:
      "Ide video narasi sering berhenti di tengah jalan: topiknya ada, tetapi skrip, pembagian scene, gambar tiap adegan, voice-over, dan caption harus disiapkan satu per satu. StoryFrame AI merapikan pekerjaan itu dalam satu alur berbasis web. Dari ide dan pilihan gaya bahasa serta visual, AI menyusun skrip dan scene terstruktur, membuat gambar per scene dan voice-over, lalu me-render video narasi Full HD 1080p dengan caption animasi, gerakan kamera, transisi, efek suara, dan musik latar.\n\nSelain mode narator, ada mode dialog untuk cerita dua karakter: skrip dialog, Character Bible agar wajah dan pakaian karakter konsisten, serta paket prompt produksi (gambar, video, motion, dan arahan kamera) disiapkan untuk dieksekusi di tools video AI pilihan Anda seperti Veo atau Kling. Cocok untuk kreator cerita, pendidik, dan seller yang rutin membuat video narasi pendek dari HP atau laptop; hasil skrip, fakta, dan suara tetap perlu diperiksa sebelum video tayang." +
      DISCLOSURE,
    descriptionEn:
      "Narrated-video ideas often stall halfway: the topic is there, but the script, scene breakdown, per-scene images, voice-over, and captions each need separate work. StoryFrame AI tidies that into one web-based flow. From an idea plus language and visual style choices, it builds a structured script and scenes, generates per-scene images and voice-over, then renders a Full HD 1080p narrator video with animated captions, camera movement, transitions, sound effects, and background music. A dialogue mode prepares two-character story scripts, a Character Bible for consistent faces and outfits, and a production prompt package to execute in your chosen AI video tool such as Veo or Kling. Check the script, facts, and voice before publishing. Affiliate link — I have not tested this myself and may earn a commission at no extra cost to you.",
    priceFormatted: "Rp119.000 sekali bayar",
    priceLabelEn: "Rp119,000 one-time payment",
    priceAmount: 119000,
    badge: "Rekomendasi afiliasi — belum saya uji sendiri",
    badgeEn: "Affiliate recommendation — not tested by me yet",
    category: "AI Tools",
    stock: null,
    gallery: [],
    thumbnailUrl:
      "https://sigitadi.id/images/products/storyframe-ai-video-narasi.svg",
    ctaUrl: "https://member.affiliateaja.com/aff/70741/14220/",
    purchaseType: "affiliate",
    customButtonLabel: "Beli",
    seoContent: {
      headline: "StoryFrame AI: Ubah Ide Menjadi Video Narasi dan Dialog Sinematik",
      headlineEn: "StoryFrame AI: Turn Ideas into Narrated and Cinematic Dialogue Videos",
      metaTitle: "StoryFrame AI — Tools AI Video Narasi untuk Kreator Konten",
      metaDescription: "StoryFrame AI membantu kreator mengubah ide menjadi video narasi 1080p lengkap dengan skrip, scene, voice-over, caption, dan paket prompt dialog.",
      imageAlt: "Tampilan StoryFrame AI, tools AI untuk membuat video narasi dan dialog sinematik",
      imageAltEn: "StoryFrame AI tool for creating narrated and cinematic dialogue videos",
      intro: [
        "Video narasi yang enak ditonton jarang lahir dari satu klik. Ada hook yang harus berhenti di mata penonton, skrip yang mengalir, scene yang berganti pada ritme yang pas, suara yang konsisten, dan caption yang membantu penonton yang menonton tanpa suara. StoryFrame AI menyatukan tahapan itu: Anda masukkan ide, pilih mode narator atau dialog, topik, durasi, gaya bahasa, dan gaya visual, lalu AI menyusun skrip beserta scene terstrukturnya.",
        "Nilai praktisnya terasa pada konsistensi. Karakter atau maskot bisa dikunci agar tampil sama di banyak video, dengan 37 gaya visual dari stickman dan doodle explainer sampai anime dan claymation. Untuk cerita dialog dengan karakter berjalan dan lip-sync, StoryFrame menyiapkan skrip, Character Bible, dan prompt siap pakai untuk tools video AI eksternal, jadi Anda tidak menulis ulang arahan produksi dari nol untuk setiap adegan."
      ],
      introEn: [
        "A watchable narrated video rarely comes from one click. It needs a hook, a flowing script, scenes cut on the right rhythm, a consistent voice, and captions for silent viewers. StoryFrame AI combines those stages: enter an idea, choose narrator or dialogue mode, topic, duration, language style, and visual style, and it builds the script with structured scenes.",
        "Its practical value is consistency. A character or mascot can be locked to look the same across videos, with 37 visual styles from stickman and doodle explainer to anime and claymation. For dialogue stories with walking, lip-synced characters, it prepares the script, Character Bible, and ready-to-use prompts for external AI video tools."
      ],
      useCases: ["Kreator cerita dan fakta pendek yang mengunggah video narasi secara rutin", "Pendidik yang mengubah materi menjadi video penjelasan bergaya doodle atau animasi", "Seller yang membuat video cerita produk dengan maskot yang konsisten", "Kreator dialog dua karakter yang butuh skrip dan prompt produksi terstruktur"],
      useCasesEn: ["Story and short-fact creators publishing narrated videos regularly", "Educators turning material into doodle or animated explainer videos", "Sellers making product-story videos with a consistent mascot", "Two-character dialogue creators who need structured scripts and production prompts"],
      features: ["Mode narator: riset topik, generator niche dan hook-angle dari ide awal", "Breakdown scene otomatis dengan prompt dan gambar per scene", "Voice-over konsisten dan render video Full HD 1080p langsung di aplikasi", "Caption animasi, gerakan kamera dinamis, transisi, efek suara, dan musik latar", "Karakter atau maskot terkunci dan 37 gaya visual, dari stickman sampai anime", "Mode dialog: skrip dialog, Character Bible, dan paket prompt gambar-video-motion"],
      featuresEn: ["Narrator mode: topic research, niche and hook-angle generator from an idea", "Automatic scene breakdown with prompts and per-scene images", "Consistent voice-over and Full HD 1080p rendering in the app", "Animated captions, dynamic camera movement, transitions, sound effects, and music", "Locked character or mascot and 37 visual styles, from stickman to anime", "Dialogue mode: dialogue scripts, Character Bible, and image-video-motion prompt package"],
      limitations: ["Saya belum menguji StoryFrame AI sendiri; halaman ini rekomendasi afiliasi, bukan review hasil pemakaian", "Render langsung di aplikasi berlaku untuk mode narator dari gambar diam dengan gerakan kamera, caption, dan voice-over", "Mode dialog menyiapkan skrip dan prompt; video karakter berjalan dengan lip-sync dieksekusi di tools AI eksternal pilihan Anda, aksesnya terpisah", "Fakta, nama, dan angka pada skrip serta hasil suara tetap wajib diperiksa sebelum tayang; harga, fitur, akses, dan refund mengikuti halaman resmi penjual partner"],
      limitationsEn: ["I have not tested StoryFrame AI myself; this is an affiliate recommendation, not a hands-on review", "In-app rendering applies to narrator mode, assembling still images with camera movement, captions, and voice-over", "Dialogue mode prepares scripts and prompts; walking lip-synced character video runs in your chosen external AI tool, with separate access", "Check facts, names, and numbers in the script and voice before publishing; price, features, access, and refunds follow the partner seller"],
      faqs: [
        { q: "StoryFrame AI menghasilkan video final atau hanya prompt?", a: "Dua-duanya, tergantung mode. Mode narator me-render video MP4 Full HD 1080p langsung di aplikasi. Mode dialog menyiapkan skrip, Character Bible, dan paket prompt untuk dieksekusi di tools video AI pilihan Anda." },
        { q: "Apakah perlu menginstal aplikasi?", a: "Menurut penjual, StoryFrame AI 100% berbasis web dan bisa dipakai dari HP maupun laptop tanpa instalasi. Akses digitalnya melalui member area AffiliateAja setelah checkout." },
        { q: "Apakah karakter bisa tampil konsisten di banyak video?", a: "Penjual menyebut karakter atau maskot bisa dikunci, termasuk memakai foto sendiri, dan Character Bible menjaga wajah, usia, pakaian, dan kepribadian karakter pada mode dialog." },
        { q: "Apakah ini produk Sigit?", a: "Bukan. StoryFrame AI dibuat dan didukung penjual partner; tombol beli membuka toko online partner melalui link afiliasi." }
      ],
      faqsEn: [
        { q: "Does StoryFrame AI produce a final video or only prompts?", a: "Both, depending on the mode. Narrator mode renders a Full HD 1080p MP4 directly in the app. Dialogue mode prepares the script, Character Bible, and prompt package to execute in your chosen AI video tool." },
        { q: "Do I need to install an app?", a: "According to the seller, StoryFrame AI is fully web-based and works on phone or laptop without installation. Digital access is through the AffiliateAja member area after checkout." },
        { q: "Can a character stay consistent across videos?", a: "The seller says a character or mascot can be locked, including using your own photo, and the Character Bible keeps face, age, outfit, and personality consistent in dialogue mode." },
        { q: "Is this Sigit's product?", a: "No. StoryFrame AI is made and supported by the partner seller, and the buy button opens the partner store through an affiliate link." }
      ],
      internalLinks: [
        { href: "/pelatihan-prompt-engineering", label: "pelatihan prompt engineering untuk tim dan kreator", labelEn: "prompt engineering training for teams and creators" },
        { href: "/artikel/membuat-video-di-chatgpt", label: "panduan membuat video AI dengan ChatGPT", labelEn: "guide to making AI videos with ChatGPT" }
      ],
    },
    published: true,
    order: 107,
  },
  {
    id: "affiliate-tautinaja",
    slug: "tautinaja-platform-toko-online",
    title: "TautinAja",
    titleEn: "TautinAja",
    description:
      "Banyak usaha kecil mulai jualan online dengan alat yang terpisah-pisah: satu untuk biolink, satu untuk katalog, satu lagi untuk formulir dan statistik. TautinAja menyatukan kebutuhan dasar itu dalam satu dashboard berbasis web tanpa coding. Dari sana Anda bisa membuat website sederhana, biolink, landing page promosi, shortlink, QR Code, formulir, dan toko online untuk produk fisik, digital, e-course, maupun katalog affiliate.\n\nPaket Startup yang ditampilkan di halaman ini aktif satu tahun, mendukung satu custom domain, maksimal sepuluh produk per kategori, dan seratus kredit email per bulan. Ada juga statistik kunjungan, tracking pixel, serta akses layanan pembayaran dan pengiriman sesuai ketentuan mitra. Cocok untuk UMKM, kreator, dan penjual jasa yang ingin etalase online rapi sebelum berinvestasi ke website custom; batas paket dan biaya layanan pihak ketiga tetap perlu dibaca sebelum membeli." +
      DISCLOSURE,
    descriptionEn:
      "Many small businesses start selling online with scattered tools: one for a bio link, another for a catalog, and more for forms and statistics. TautinAja brings those basics into one web dashboard without coding, covering simple websites, bio links, promo landing pages, short links, QR codes, forms, and an online store for physical, digital, course, and affiliate products. The Startup plan shown here runs for one year with one custom domain, up to ten products per category, and one hundred email credits per month. It also includes visit statistics, tracking pixels, and access to payment and shipping services under partner terms. Check plan limits and third-party service fees before buying. Affiliate link — I have not tested this myself and may earn a commission at no extra cost to you.",
    priceFormatted: "Rp149.000 per tahun",
    priceLabelEn: "Rp149,000 per year",
    priceAmount: 149000,
    badge: "Rekomendasi afiliasi — belum saya uji sendiri",
    badgeEn: "Affiliate recommendation — not tested by me yet",
    category: "Website",
    stock: null,
    gallery: [],
    thumbnailUrl: "https://sigitadi.id/images/products/tautinaja-platform-toko-online.svg",
    ctaUrl: "https://member.affiliateaja.com/aff/70741/14800/",
    purchaseType: "affiliate",
    customButtonLabel: "Beli",
    seoContent: {
      headline: "TautinAja: Platform Biolink, Landing Page, dan Toko Online untuk UMKM",
      headlineEn: "TautinAja: Bio Link, Landing Page, and Online Store Platform for Small Businesses",
      metaTitle: "TautinAja — Platform Toko Online dan Biolink untuk UMKM",
      metaDescription: "TautinAja membantu UMKM membuat biolink, landing page, katalog, dan toko online tanpa coding, dengan paket Startup satu tahun dan custom domain.",
      imageAlt: "Logo TautinAja, platform biolink landing page dan toko online untuk UMKM",
      imageAltEn: "TautinAja logo, bio link landing page and online store platform",
      intro: [
        "Etalase online yang rapi tidak selalu harus dimulai dari website custom. Untuk usaha yang baru memvalidasi produk, kebutuhan paling mendesak biasanya sederhana: satu tautan yang bisa dibagikan, katalog yang mudah dibuka dari HP, halaman promosi untuk penawaran tertentu, dan cara mencatat kunjungan. TautinAja menggabungkan kebutuhan itu dalam satu dashboard agar pemilik usaha tidak berpindah-pindah alat.",
        "Paket Startup memberi ruang mulai yang jelas: masa aktif satu tahun, satu custom domain, sepuluh produk per kategori, dan kredit email bulanan. Batas itu penting dibaca sejak awal. Jika katalog Anda cepat membesar, butuh beberapa domain, atau email marketing menjadi kanal utama, paket yang lebih tinggi mungkin lebih masuk akal daripada memaksakan paket awal."
      ],
      introEn: [
        "A tidy online storefront does not always need to start with a custom website. Early-stage sellers usually need one shareable link, a mobile-friendly catalog, promo pages for specific offers, and basic visit tracking. TautinAja combines those needs in one dashboard.",
        "The Startup plan sets clear starting limits: one year of access, one custom domain, ten products per category, and monthly email credits. If your catalog grows quickly or email becomes a main channel, a higher plan may fit better than forcing the entry plan."
      ],
      useCases: ["UMKM yang butuh katalog dan toko online sederhana tanpa coding", "Kreator yang menyatukan biolink, produk digital, dan halaman promosi", "Penjual jasa yang memakai landing page dan formulir pendaftaran", "Affiliate marketer yang merapikan katalog rekomendasi dan shortlink"],
      useCasesEn: ["Small businesses needing a simple catalog and online store without coding", "Creators combining bio links, digital products, and promo pages", "Service sellers using landing pages and signup forms", "Affiliate marketers organizing recommendation catalogs and short links"],
      features: ["Website sederhana, biolink, dan landing page tanpa coding", "Toko online untuk produk fisik, digital, e-course, dan affiliate", "Shortlink, QR Code, formulir, dan halaman donasi", "Satu custom domain pada paket Startup", "Statistik kunjungan dan tracking pixel untuk evaluasi promosi", "Seratus kredit Email Sender per bulan pada paket Startup"],
      featuresEn: ["Simple websites, bio links, and landing pages without coding", "Online store for physical, digital, course, and affiliate products", "Short links, QR codes, forms, and donation pages", "One custom domain on the Startup plan", "Visit statistics and tracking pixels for promo evaluation", "One hundred Email Sender credits per month on Startup"],
      limitations: ["Saya belum menguji TautinAja sendiri; halaman ini rekomendasi afiliasi, bukan review hasil pemakaian", "Paket Startup dibatasi satu custom domain, sepuluh produk per kategori, dan seratus kredit email per bulan", "Saldo, biaya transaksi, ongkir, cashback, dan metode pembayaran mengikuti ketentuan layanan atau mitra terkait", "Add-on promosi otomatis dan WhatsApp Sender berbayar terpisah dan tidak termasuk paket; harga, fitur, akses, dan refund mengikuti halaman resmi penjual partner"],
      limitationsEn: ["I have not tested TautinAja myself; this is an affiliate recommendation, not a hands-on review", "Startup is limited to one custom domain, ten products per category, and one hundred email credits monthly", "Balances, transaction fees, shipping, cashback, and payment methods follow the related service or partner terms", "Automation and WhatsApp Sender add-ons cost extra and are not included; price, features, access, and refunds follow the partner seller"],
      faqs: [
        { q: "TautinAja cocok untuk siapa?", a: "UMKM, kreator, penjual jasa, dan affiliate marketer yang ingin biolink, katalog, landing page, dan toko online sederhana dalam satu dashboard tanpa coding." },
        { q: "Berapa lama paket Startup aktif?", a: "Menurut halaman penjual, paket Startup aktif satu tahun dengan satu custom domain, maksimal sepuluh produk per kategori, dan seratus kredit email per bulan." },
        { q: "Apakah semua fitur promosi sudah termasuk?", a: "Tidak. Promosi Otomatis dan WhatsApp Sender adalah add-on berbayar terpisah. Baca batas paket dan ketentuan mitra pembayaran atau pengiriman sebelum membeli." },
        { q: "Apakah ini produk Sigit?", a: "Bukan. TautinAja dibuat dan didukung penjual partner; tombol beli membuka toko online partner melalui link afiliasi." }
      ],
      faqsEn: [
        { q: "Who is TautinAja for?", a: "Small businesses, creators, service sellers, and affiliate marketers who want bio links, catalogs, landing pages, and a simple online store in one dashboard without coding." },
        { q: "How long does the Startup plan last?", a: "According to the seller, Startup runs for one year with one custom domain, up to ten products per category, and one hundred email credits per month." },
        { q: "Are all promotion features included?", a: "No. Automation and WhatsApp Sender are separate paid add-ons. Read plan limits and payment or shipping partner terms before buying." },
        { q: "Is this Sigit's product?", a: "No. TautinAja is made and supported by the partner seller, and the buy button opens the partner store through an affiliate link." }
      ],
      internalLinks: [
        { href: "/pembuatan-website", label: "pembuatan website bisnis custom untuk kebutuhan yang lebih spesifik", labelEn: "custom business website development for more specific needs" },
        { href: "/artikel/ai-agent-untuk-digital-entrepreneur", label: "AI agent untuk digital entrepreneur pemula", labelEn: "AI agents for beginner digital entrepreneurs" }
      ],
    },
    published: true,
    order: 108,
  },
  {
    id: "affiliate-bioqu",
    slug: "bioqu-biolink-toko-online",
    title: "BioQu",
    titleEn: "BioQu",
    description:
      "Promosi online sering tersebar di banyak tempat: link bio di satu aplikasi, katalog di chat, halaman penawaran belum ada. BioQu menyatukan kebutuhan dasar itu dalam satu aplikasi berbasis web yang bisa dibuka dari HP atau laptop tanpa instalasi dan tanpa coding. Dari satu dashboard Anda bisa membuat link bio profesional, halaman promosi produk atau jasa, halaman affiliate, katalog sederhana, dan toko online berbasis WhatsApp dengan tombol order yang mengarah ke WhatsApp.\n\nBioQu dijual sebagai langganan: Rp47.000 untuk 3 bulan, Rp69.000 untuk 6 bulan, dan Rp119.000 untuk 1 tahun yang ditampilkan di halaman ini. Selama masa langganan aktif Anda bisa membuat banyak halaman, melihat statistik kunjungan, dan mengikuti video tutorial serta grup support. Batasnya juga jelas: belum ada custom domain, tidak ada hitung ongkir otomatis, dan tidak ada sistem garansi. Cocok untuk UMKM, kreator, dan affiliate pemula yang butuh etalase rapi sebelum membuat website sendiri." +
      DISCLOSURE,
    descriptionEn:
      "Online promotion often ends up scattered: a bio link in one app, the catalog in chat, and no offer page at all. BioQu brings those basics into one web-based app you can open from a phone or laptop without installing anything or coding, covering professional bio links, product and service promo pages, affiliate pages, simple catalogs, and a WhatsApp-based online store. BioQu is a subscription: Rp47,000 for 3 months, Rp69,000 for 6 months, and Rp119,000 for the 1-year plan shown here. While the subscription is active you can create many pages, view visit statistics, and use video tutorials and support groups. The limits are clear too: no custom domain yet, no automatic shipping calculation, and no warranty system. Affiliate link — I have not tested this myself and may earn a commission at no extra cost to you.",
    priceFormatted: "Rp119.000 per tahun",
    priceLabelEn: "Rp119,000 per year",
    priceAmount: 119000,
    badge: "Rekomendasi afiliasi — belum saya uji sendiri",
    badgeEn: "Affiliate recommendation — not tested by me yet",
    category: "Website",
    stock: null,
    gallery: [],
    thumbnailUrl: "https://sigitadi.id/images/products/bioqu-biolink-toko-online.svg",
    ctaUrl: "https://member.affiliateaja.com/aff/70741/552/",
    purchaseType: "affiliate",
    customButtonLabel: "Beli",
    seoContent: {
      headline: "BioQu: Biolink, Halaman Promosi, dan Toko Online Sederhana dari HP",
      headlineEn: "BioQu: Bio Links, Promo Pages, and a Simple Online Store from Your Phone",
      metaTitle: "BioQu — Biolink dan Toko Online Sederhana untuk UMKM",
      metaDescription: "BioQu membantu UMKM membuat biolink, halaman promosi, katalog, dan toko online sederhana berbasis WhatsApp dari HP, tanpa coding.",
      imageAlt: "Logo BioQu, aplikasi biolink halaman promosi dan toko online sederhana",
      imageAltEn: "BioQu logo, bio link promo page and simple online store app",
      intro: [
        "Calon pembeli biasanya datang dari tautan yang pendek: bio Instagram, status WhatsApp, atau link yang dibagikan di grup. Kalau tautan itu membuka halaman yang rapi berisi produk, harga, dan tombol order, percakapan jualan jadi lebih mudah dimulai. BioQu dibuat untuk kebutuhan itu: aplikasi berbasis web untuk membuat link bio, halaman promosi, katalog sederhana, halaman affiliate, dan toko online berbasis WhatsApp, semuanya bisa dikelola dari HP.",
        "Model langganannya perlu dibaca sejak awal. Paket 3 bulan Rp47.000 cocok untuk mencoba, 6 bulan Rp69.000 untuk yang sudah rutin promosi, dan 1 tahun Rp119.000 yang ditampilkan di halaman ini. Selama langganan aktif Anda bisa membuat banyak halaman dan melihat statistik kunjungannya. Kalau nanti butuh domain sendiri, ongkir otomatis, atau sistem toko yang lebih lengkap, itu tanda kebutuhan Anda sudah naik kelas ke website custom."
      ],
      introEn: [
        "Buyers usually arrive through a short link: an Instagram bio, a WhatsApp status, or a link shared in a group. BioQu is a web-based app for that moment, covering bio links, promo pages, simple catalogs, affiliate pages, and a WhatsApp-based online store, all manageable from a phone.",
        "Read the subscription model first. Three months costs Rp47,000, six months Rp69,000, and the 1-year plan shown here Rp119,000. While active you can create many pages and view visit statistics. Needing your own domain or automatic shipping later means you have outgrown it and a custom website fits better."
      ],
      useCases: ["UMKM yang butuh katalog dan tombol order WhatsApp tanpa website", "Kreator yang menyatukan semua tautan penting dalam satu link bio", "Affiliate marketer yang ingin halaman promosi lebih rapi dari link mentah", "Penjual jasa yang membuat halaman penawaran sederhana untuk dibagikan"],
      useCasesEn: ["Small businesses needing a catalog and WhatsApp order button without a website", "Creators gathering every important link into one bio link", "Affiliate marketers wanting promo pages tidier than raw links", "Service sellers making simple offer pages to share"],
      features: ["Link bio profesional untuk media sosial dan WhatsApp", "Halaman promosi produk, jasa, dan affiliate tanpa coding", "Katalog produk sederhana dan toko online berbasis WhatsApp", "Banyak halaman selama masa langganan aktif, dikelola dari HP atau laptop", "Statistik kunjungan halaman untuk melihat performa promosi", "Video tutorial, grup support WhatsApp dan Telegram, bonus LandingPage GPT tercantum di halaman penjual"],
      featuresEn: ["Professional bio links for social media and WhatsApp", "Product, service, and affiliate promo pages without coding", "Simple product catalogs and a WhatsApp-based online store", "Many pages while the subscription is active, managed from phone or laptop", "Page visit statistics to see promo performance", "Video tutorials, WhatsApp and Telegram support groups, LandingPage GPT bonus listed by the seller"],
      limitations: ["Saya belum menguji BioQu sendiri; halaman ini rekomendasi afiliasi, bukan review hasil pemakaian", "BioQu belum memakai custom domain; halaman memakai link yang tersedia dari sistem BioQu", "Tidak ada hitung ongkir otomatis dan tidak ada sistem garansi; bantuan lewat tutorial dan grup support", "Halaman aktif selama masa langganan berjalan; harga, fitur, akses, dan refund mengikuti halaman resmi penjual partner"],
      limitationsEn: ["I have not tested BioQu myself; this is an affiliate recommendation, not a hands-on review", "BioQu has no custom domain yet; pages use links provided by the BioQu system", "No automatic shipping calculation and no warranty system; help comes via tutorials and support groups", "Pages stay active while the subscription runs; price, features, access, and refunds follow the partner seller"],
      faqs: [
        { q: "Berapa harga BioQu dan berapa lama aktifnya?", a: "Menurut halaman penjual, BioQu langganan Rp47.000 untuk 3 bulan, Rp69.000 untuk 6 bulan, dan Rp119.000 untuk 1 tahun. Halaman yang dibuat aktif selama masa langganan berjalan." },
        { q: "Apakah BioQu bisa memakai domain sendiri?", a: "Untuk saat ini belum. Penjual menyatakan BioQu tidak menggunakan fitur custom domain, jadi halaman memakai link yang tersedia dari sistem BioQu." },
        { q: "Apakah ongkir dihitung otomatis?", a: "Tidak ada. BioQu difokuskan untuk halaman promosi, link bio, katalog sederhana, dan order berbasis WhatsApp, jadi ongkir dibicarakan langsung dengan pembeli." },
        { q: "Apakah ini produk Sigit?", a: "Bukan. BioQu dibuat dan didukung penjual partner; tombol beli membuka toko online partner melalui link afiliasi." }
      ],
      faqsEn: [
        { q: "How much is BioQu and how long does it last?", a: "According to the seller, BioQu costs Rp47,000 for 3 months, Rp69,000 for 6 months, and Rp119,000 for 1 year. Pages stay active while the subscription runs." },
        { q: "Can BioQu use my own domain?", a: "Not yet. The seller states BioQu has no custom-domain feature, so pages use links provided by the BioQu system." },
        { q: "Is shipping calculated automatically?", a: "No. BioQu focuses on promo pages, bio links, simple catalogs, and WhatsApp-based ordering, so shipping is discussed directly with the buyer." },
        { q: "Is this Sigit's product?", a: "No. BioQu is made and supported by the partner seller, and the buy button opens the partner store through an affiliate link." }
      ],
      internalLinks: [
        { href: "/pembuatan-website", label: "pembuatan website bisnis dengan domain sendiri", labelEn: "business website development with your own domain" },
        { href: "/artikel/ai-agent-untuk-digital-entrepreneur", label: "AI agent untuk digital entrepreneur pemula", labelEn: "AI agents for beginner digital entrepreneurs" }
      ],
    },
    published: true,
    order: 109,
  },
];

const AFFILIATE_BADGE_ID = "Rekomendasi afiliasi — belum saya uji sendiri";
const AFFILIATE_BADGE_EN = "Affiliate recommendation — not tested by me yet";

/**
 * Produk kode melengkapi katalog DB; baris DB dengan slug sama selalu menang
 * untuk isi, tetapi badgeEn dilengkapi dari produk kode ber-slug sama (baris
 * DB tidak menyimpan badgeEn) agar kartu hub/homepage/modal tidak jatuh ke
 * badge Indonesia di mode Inggris. Thumbnail juga selalu dari produk kode:
 * gambar resmi partner disimpan lokal di public/images/products/ karena URL
 * remote partner pernah 404 (StoryFrame AI, BioQu) dan baris DB lama masih
 * bisa menyimpan URL remote tersebut.
 */
export function mergeCodeProducts(products: ProductData[]): ProductData[] {
  const codeBySlug = new Map(CODE_PRODUCTS.filter((p) => p.slug).map((p) => [p.slug, p]));
  const normalized = products.map((p) => ({
    ...p,
    thumbnailUrl:
      (p.slug ? codeBySlug.get(p.slug)?.thumbnailUrl : null) || p.thumbnailUrl,
    badgeEn:
      p.badgeEn ||
      (p.slug ? codeBySlug.get(p.slug)?.badgeEn : null) ||
      (p.badge === AFFILIATE_BADGE_ID ? AFFILIATE_BADGE_EN : null),
    category:
      p.category === "VPS dan Infrastruktur Server" || p.category === "VPS & Server"
        ? "Server"
        : p.category === "Tools AI untuk Konten UMKM"
          ? "AI Tools"
          : p.category,
    customButtonLabel:
      p.purchaseType === "affiliate" && p.customButtonLabel === "Beli Langsung"
        ? "Beli"
        : p.customButtonLabel,
  }));
  const slugs = new Set(normalized.map((p) => p.slug).filter(Boolean));
  return [...normalized, ...CODE_PRODUCTS.filter((p) => !slugs.has(p.slug))].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0),
  );
}
