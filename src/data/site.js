"use strict";

const menu = require("./menu.json");
const specials = require("./specials.json");
const gallery = require("./gallery.json");

const WHATSAPP_PRIMARY = "6282118634634";
const WHATSAPP_SECONDARY = "628172379296";

const site = {
  lang: "id",
  baseUrl: "https://dapur21.my.id",
  lastModified: "2026-12-05T00:00:00Z",
  brand: {
    name: "Warung",
    sub: "Dapur21",
    fullName: "Warung Dapur21",
    tagline: "Hidangan Rumah dengan Kebahagiaan",
    logo: { avif: "assets/img/logo.avif", fallback: "assets/img/logo.png", alt: "Logo Warung Dapur21" },
    favicon: "assets/img/favicon.png",
    appleTouchIcon: "assets/img/apple-touch-icon.png",
  },
  seo: {
    title: "Warung Dapur21 — Hidangan Rumah dengan Kebahagiaan",
    description:
      "Hidangan Rumah dengan kebahagiaan. Warung Dapur21 menyajikan ayam geprek, ayam bakar, soto ayam, pecel lele, pepes ikan, dan aneka tumisan rumahan.",
    keywords:
      "Warung Dapur21, Dapur21, masakan rumahan, ayam geprek, soto ayam, pecel lele, pepes ikan, pesan antar Bandung",
    ogImage: "assets/img/og-image.jpg",
    twitterCreator: "@r1wdd",
  },
  navigation: [
    { href: "#hero", label: "Home" },
    { href: "#menu", label: "Menu" },
    { href: "#specials", label: "Best Seller" },
    { href: "#takeaway", label: "Pesan Antar" },
    { href: "#gallery", label: "Galeri" },
    { href: "#contact", label: "Kontak" },
  ],
  hero: {
    badge: "07:00 – 17:00 WIB",
    location: "Sukaati, Bandung",
    title: "Warung",
    titleAccent: "Dapur21",
    titleParticle: {
      enabled: true,
      respectReducedMotion: false,
      gap: 3,
      radius: 88,
      force: 9.5,
      returnEase: 0.085,
      friction: 0.84,
      particleSize: 1.55,
    },
    subtitle:
      "Hidangan Rumah dengan kebahagiaan. Masakan rumahan segar setiap hari — dari ayam geprek pedas mantap, soto hangat, hingga tumisan pilihan untuk santap harian maupun acara spesial.",
    subtitleScramble: {
      enabled: true,
      respectReducedMotion: false,
      chars: "lowerCase",
      duration: 2.4,
      revealDelay: 0.35,
      speed: 0.45,
      repeatDelay: 0,
      phrases: [
        "Hidangan Rumah dengan kebahagiaan. Masakan rumahan segar setiap hari — dari ayam geprek pedas mantap, soto hangat, hingga tumisan pilihan untuk santap harian maupun acara spesial.",
      ],
    },
    background: { avif: "assets/img/hero-bg.avif", fallback: "assets/img/hero-bg.jpg" },
    info: [
      { icon: "clock", label: "Jam Operasional", value: "Ahad – Sabtu · 07:00 – 17:00 WIB" },
      { icon: "pin", label: "Alamat Warung", value: "Jl. Sukaati Permai 2 No. 2, Bandung" },
      { icon: "bag", label: "Tersedia Di", value: "ShopeeFood, GoFood, GrabFood & WA" },
    ],
  },
  menu: {
    eyebrow: "Daftar Menu",
    title: "Sajian Rumahan Dapur21",
    subtitle:
      "Pilih hidangan favorit keluarga yang dimasak hangat setiap pagi dengan bumbu rumahan pilihan.",
    searchPlaceholder: "Cari ayam, soto, tumis...",
    searchLabel: "Cari menu Dapur21",
    emptyTitle: "Menu Tidak Ditemukan",
    emptyText:
      "Coba kata kunci lain atau pilih kategori <strong>Semua</strong> untuk melihat seluruh hidangan Dapur21.",
    filters: [
      { id: "all", label: "Semua" },
      { id: "best-seller", label: "Best Seller" },
      { id: "tumis", label: "Tumis & Sayur" },
    ],
  },
  specials: {
    eyebrow: "Specials",
    title: "Best Seller Pilihan Pelanggan",
    subtitle:
      "Kenali lebih dekat tujuh hidangan andalan yang paling sering dipesan di Warung Dapur21.",
    tablistLabel: "Menu Best Seller Dapur21",
  },
  takeaway: {
    eyebrow: "Pesan Antar",
    title: "Nikmati Dapur21 dari Rumah",
    subtitle:
      "Pesan hidangan favorit melalui aplikasi layanan antar pilihan Anda atau langsung via WhatsApp untuk pesanan nasi box dan tumpeng.",
    channels: [
      {
        id: "shopeefood",
        modifier: "delivery-card--wa",
        icon: "assets/img/sf.png",
        title: "ShopeeFood",
        description: "Pesan praktis lewat aplikasi ShopeeFood dengan berbagai promo ongkir menarik.",
        buttonLabel: "Buka ShopeeFood",
        buttonModifier: "delivery-btn--Shopeefood",
        href: "https://shopee.co.id/universal-link/now-food/shop/20482352?deep_and_deferred=1&share",
      },
      {
        id: "gofood",
        modifier: "delivery-card--gofood",
        icon: "assets/img/gofood.png",
        title: "GoFood",
        description: "Pengantaran cepat langsung dari dapur ke rumah atau kantor Anda di area Bandung.",
        buttonLabel: "Buka GoFood",
        buttonModifier: "delivery-btn--gofood",
        href: "https://gofood.link/a/AehR55u",
      },
      {
        id: "grabfood",
        modifier: "delivery-card--grabfood",
        icon: "assets/img/grab.png",
        title: "GrabFood",
        description: "Temukan menu lengkap Dapur21 di GrabFood dan pesan makan siang lebih mudah.",
        buttonLabel: "Pesan GrabFood",
        buttonModifier: "delivery-btn--grab",
        href: "https://r.grab.com/g/6-20241227_132553_8fbe2dcb18b640d1942888ec1081834f_MEXMPS-6-C24WJTUANJUGNE",
      },
      {
        id: "whatsapp",
        modifier: "delivery-card--wa",
        icon: "assets/img/wa.png",
        title: "Wa Order",
        description: "Pengantaran cepat langsung dari dapur ke rumah atau kantor Anda di area Bandung.",
        buttonLabel: "Pesan WhatsApp",
        buttonModifier: "delivery-btn--wa",
        href: `https://wa.me/${WHATSAPP_PRIMARY}`,
      },
    ],
  },
  gallery: {
    eyebrow: "Galeri",
    title: "Galeri Dapur21",
    subtitle:
      "Dokumentasi sajian tumpeng, paket nasi box, dan pesanan spesial yang telah kami antarkan untuk pelanggan.",
    helpText: "Geser atau pilih foto — klik foto tengah untuk layar penuh",
    rows: Math.ceil(gallery.length / 4),
    cols: 4,
    coverflow: {
      enabled: true,
      respectReducedMotion: false,
      duration: 0.5,
      autoplay: true,
      autoplayDelay: 3,
      visibleSides: 3,
    },
  },
  contact: {
    eyebrow: "Kontak",
    title: "Kunjungi & Hubungi Kami",
    subtitle:
      "Datang langsung ke warung kami di Bandung atau hubungi tim kami melalui WhatsApp untuk pemesanan cepat.",
    cards: {
      location: {
        title: "Lokasi Warung",
        text: "Jl. Sukaati Permai 2 No. 2, Pasirluyu, Kota Bandung 40254",
        href: "https://maps.google.com/?q=Warung+Dapur+21,+Jalan+Sukaati+Permai+II,+Pasirluyu,+Bandung",
        linkLabel: "Buka di Google Maps",
      },
      hours: {
        title: "Jam Buka",
        text: "Ahad – Sabtu: 07:00 – 17:00 WIB",
        pill: "07:00 – 17:00 WIB",
      },
      whatsapp: {
        title: "WhatsApp Pemesanan",
        text: "Siap melayani pesan antar langsung, nasi box, maupun tumpeng.",
        links: [
          { href: `https://wa.me/${WHATSAPP_PRIMARY}`, label: "WhatsApp 1 (+62 821-1863-4634)", style: "gold" },
          { href: `https://wa.me/${WHATSAPP_SECONDARY}`, label: "WhatsApp 2 (+62 817-2379-296)", style: "outline" },
        ],
      },
    },
    map: {
      src: "https://maps.google.com/maps?q=Warung+Dapur+21,+Jalan+Sukaati+Permai+II,+Pasirluyu,+Bandung&t=&z=16&ie=UTF8&iwloc=&output=embed",
      title: "Peta Lokasi Warung Dapur21 Bandung",
      placeholder: "Memuat peta lokasi Warung Dapur21...",
    },
  },
  footer: {
    bio: "Hidangan Rumah dengan kebahagiaan.",
    address: "Jl. Sukaati Permai 2 No. 2, Bandung 40254.",
    heading: "Social Media Dapur21",
    socials: [
      { id: "facebook", href: "https://fb.com/warung.d21", label: "Facebook Warung Dapur21" },
      { id: "instagram", href: "https://instagram.com/warung.d21", label: "Instagram Warung Dapur21" },
      { id: "whatsapp", href: `https://wa.me/${WHATSAPP_SECONDARY}`, label: "WhatsApp 2 Dapur21" },
      { id: "whatsapp", href: `https://wa.me/${WHATSAPP_PRIMARY}`, label: "WhatsApp 1 Dapur21" },
    ],
    copyright: "Dapur21",
    copyrightHref: "https://dapur21.my.id/",
    designer: "@r1wdd",
    designerHref: "https://wdd.my.id/",
  },
  floating: {
    whatsapp: { href: `https://wa.me/${WHATSAPP_PRIMARY}`, label: "Pesan lewat WhatsApp Dapur21", text: "WhatsApp Order" },
  },
  ui: {
    buttonShimmer: {
      enabled: true,
      respectReducedMotion: false,
      duration: "3.2s",
    },
    particleField: {
      enabled: true,
      respectReducedMotion: false,
      count: 68,
      mobileCount: 36,
      speed: 0.42,
      connectDistance: 125,
      pointerRadius: 150,
    },
    menuCardStagger: {
      enabled: true,
      respectReducedMotion: false,
      duration: 0.62,
      stagger: 0.085,
      distance: 44,
      yOffset: 22,
    },
    specialsCardFlip: {
      enabled: true,
      respectReducedMotion: false,
      tabFlipDuration: 0.56,
      cardFlipDuration: 0.72,
      flipOnHover: true,
    },
    gravityCardDrop: {
      enabled: true,
      respectReducedMotion: false,
      dropHeight: 190,
      duration: 1.05,
      stagger: 0.14,
      maxTilt: 7,
    },
    scrollStoryteller: {
      enabled: true,
      respectReducedMotion: false,
      parallaxDepth: 14,
      drawings: { enabled: true },
      morph: { enabled: true },
      chapters: [
        {
          id: "hero",
          num: "01",
          label: "Beranda",
          code: "D21.01 // BERANDA",
          title: "Warung Dapur21",
          caption: "Hidangan rumah hangat & bumbu segar setiap hari.",
          shapeKey: "flame",
        },
        {
          id: "menu",
          num: "02",
          label: "Menu",
          code: `D21.02 // ${menu.length} MENU RUMAHAN`,
          title: `${menu.length} Sajian Rumahan`,
          caption: "Ayam geprek, soto ayam, pepes ikan & aneka tumisan.",
          shapeKey: "bowl",
        },
        {
          id: "specials",
          num: "03",
          label: "Best Seller",
          code: `D21.03 // ${String(specials.length).padStart(2, "0")} BEST SELLER`,
          title: `${specials.length} Menu Juara`,
          caption: "Pilihan favorit pelanggan dengan kartu 3D interaktif.",
          shapeKey: "star",
        },
        {
          id: "takeaway",
          num: "04",
          label: "Pesan Antar",
          code: "D21.04 // 04 PESAN ANTAR",
          title: "Pesan dari Rumah",
          caption: "ShopeeFood, GoFood, GrabFood & WhatsApp Order.",
          shapeKey: "wing",
        },
        {
          id: "gallery",
          num: "05",
          label: "Galeri",
          code: `D21.05 // ${gallery.length} MOMEN DAPUR`,
          title: `${gallery.length} Dokumentasi Sajian`,
          caption: "Tumpeng, nasi box & pesanan spesial pelanggan.",
          shapeKey: "lens",
        },
        {
          id: "contact",
          num: "06",
          label: "Kontak",
          code: "D21.06 // KONTAK",
          title: "Kunjungi Dapur21",
          caption: "Jl. Sukaati Permai 2 No. 2, Bandung — pesan sekarang.",
          shapeKey: "pin",
        },
      ],
    },
    magneticPull: {
      enabled: true,
      respectReducedMotion: false,
      headerStrength: 0.36,
      headerMaxOffset: 18,
      headerRadius: 190,
      headerMaxRotation: 1.8,
      controlStrength: 0.28,
      controlMaxOffset: 10,
    },
    scrollSmoother: {
      enabled: true,
      respectReducedMotion: false,
      smooth: 1.2,
      smoothTouch: 0.12,
      effects: true,
    },
    scrollPin: {
      enabled: true,
      respectReducedMotion: false,
      disableOnMobile: false,
      anticipatePin: 1,
      scrub: 0.55,
      scaleOut: 0.96,
      opacityOut: 0.45,
      yOutPercent: -4,
    },
  },
  whatsapp: { primary: WHATSAPP_PRIMARY, secondary: WHATSAPP_SECONDARY },
};

/** Menu cards enriched with a stable data-category string (space separated). */
const menuItems = menu.map((item) => ({
  ...item,
  categoryAttr: item.categories.join(" "),
}));

/** Filter counts computed from the data, e.g. Semua 16 / Best Seller 11 / Tumis & Sayur 7. */
const menuFilters = site.menu.filters.map((filter) => ({
  ...filter,
  count: filter.id === "all" ? menuItems.length : menuItems.filter((item) => item.categories.includes(filter.id)).length,
}));

/**
 * Server-side menu filtering (used by /api/menu and by the optional
 * ?kategori= / ?q= query parameters on the home page).
 */
function filterMenu({ category = "all", query = "" } = {}) {
  const q = String(query || "").trim().toLowerCase();
  return menuItems.filter((item) => {
    const matchesCategory = category === "all" || !category || item.categories.includes(category);
    const haystack = [item.keywords, item.title, item.description].join(" ").toLowerCase();
    const matchesQuery = q === "" || haystack.includes(q);
    return matchesCategory && matchesQuery;
  });
}

module.exports = { site, menuItems, menuFilters, specials, gallery, filterMenu };
