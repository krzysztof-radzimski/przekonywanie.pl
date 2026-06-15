// ─────────────────────────────────────────────────────────────────────────
//  EDYTOWALNA TREŚĆ STRONY
//  Wszystkie teksty, linki i playlisty w jednym miejscu — zmieniaj tutaj.
// ─────────────────────────────────────────────────────────────────────────

export interface FeaturedPlaylist {
  id: string;
  name: string;
  blurb: string;
}

export const site = {
  channelId: "UCYdJWS-hVoik3q1G7MOT9vg",
  handle: "@przekonywanie",
  youtubeUrl: "https://www.youtube.com/@przekonywanie",
  youtubeSubscribeUrl: "https://www.youtube.com/@przekonywanie?sub_confirmation=1",
  blogUrl: "https://radzimski.wordpress.com",

  brand: {
    name: "Przekonywanie",
    nameAccent: "na podstawie Pism",
    fullName: "Przekonywanie na podstawie Pism",
    eyebrow: "Kanał YouTube · Czytanie Biblii",
  },

  hero: {
    primaryCta: "Subskrybuj na YouTube",
    secondaryCta: "Oglądaj odcinki",
    scrollLabel: "Przewiń",
  },

  about: {
    eyebrow: "O autorze",
    authorName: "Krzysztof Radzimski",
    pullQuote: "Wierzę, więc jestem…",
    paragraphs: [
      "Przekonywanie na podstawie Pism to przestrzeń, w której centrum znajduje się Boże Słowo — żywe, aktualne i przemieniające życie. Znajdziesz tu rozważania biblijne, analizy fragmentów Pisma Świętego oraz komentarze ukazujące głębię przesłania Ewangelii i niezmienną prawdę Bożego objawienia.",
      "Celem kanału jest ukazanie wiarygodności Biblii i jej mocy do przekonywania sumień, kształtowania myślenia i prowadzenia do spotkania z żywym Bogiem. Treści kierowane są zarówno do osób poszukujących, jak i do tych, którzy pragną pogłębić swoją znajomość Pisma i żyć zgodnie z jego nauką.",
      "Codzienne czytanie Biblii, tematyczne cykle, audiobooki i muzyka chrześcijańska — wszystko po to, by pomóc zrozumieć Boży plan zbawienia dla całej ludzkości.",
    ],
    stats: [
      { number: "17", caption: "Playlist" },
      { number: "Codziennie", caption: "Nowe odcinki" },
      { number: "Pismo", caption: "W centrum" },
    ],
  },

  playlists: {
    eyebrow: "Oglądaj",
    title: "Playlisty",
    subtitle: "Wybierz cykl i zanurz się w Słowie.",
    allTabLabel: "Wszystkie playlisty",
    allOnYouTube: "Zobacz wszystkie na YouTube",
    showMore: "Pokaż więcej",
    // Wyróżnione cykle — każdy to osobna zakładka z siatką filmów.
    featured: [
      {
        id: "PLiPYfFdHZSWe_EBaIYoS-8_tP0ubDOHTS",
        name: "Chronologiczne czytanie Biblii",
        blurb: "Całe Pismo po kolei, dzień po dniu.",
      },
      {
        id: "PLiPYfFdHZSWeg8gnkFkJ3BV-w-7iITb3v",
        name: "Wędrówka Pielgrzyma",
        blurb: "Ponadczasowa alegoria Johna Bunyana.",
      },
      {
        id: "PLiPYfFdHZSWehqoSwmkI-Pt5rqgFwl1kf",
        name: "Podstawy wiary",
        blurb: "Fundamenty chrześcijańskiej wiary.",
      },
      {
        id: "PLiPYfFdHZSWdrRDVqKl38MbMqRwzehICj",
        name: "Trudne fragmenty Biblii",
        blurb: "Wyjaśnienia niełatwych miejsc Pisma.",
      },
      {
        id: "PLiPYfFdHZSWdifQ3cSyOFeLOW_Mi-v7EE",
        name: "Rozważania biblijne",
        blurb: "Medytacje nad Słowem.",
      },
      {
        id: "PLiPYfFdHZSWf7f8ImvqsjJ_0jeksb4cEQ",
        name: "Muzyka chrześcijańska",
        blurb: "Uwielbienie i pieśni.",
      },
    ] as FeaturedPlaylist[],
  },

  readingPlan: {
    eyebrow: "Do pobrania",
    title: "Chronologiczny plan czytania Biblii",
    description:
      "Czytaj codziennie Pismo Święte w przekładzie Edycji św. Pawła, zgodnie z chronologicznym planem. Pobierz i wydrukuj listę na każdy dzień.",
    cta: "Pobierz plan (PDF)",
    byline: "PDF · do druku",
    file: "/download/Chronologiczny-plan-czytania-Biblii.pdf",
  },

  blog: {
    eyebrow: "Z bloga",
    title: "Najnowsze wpisy",
    readMore: "Czytaj dalej",
    allPosts: "Wszystkie wpisy",
  },

  footer: {
    mission: "Wierzę, więc jestem…",
    copyright: "© 2026 Krzysztof Radzimski · Przekonywanie na podstawie Pism",
    privacy: "Polityka prywatności",
    cookieSettings: "Ustawienia plików cookie",
  },

  // Dane do polityki prywatności.
  legal: {
    privacyUrl: "/polityka-prywatnosci/",
    contactEmail: "info@kosciol-jezusa.pl",
    updated: "15 czerwca 2026",
  },

  nav: [
    { label: "O kanale", href: "#o-kanale" },
    { label: "Odcinki", href: "#odcinki" },
    { label: "Plan", href: "#plan" },
    { label: "Blog", href: "#blog" },
  ],

  seo: {
    title: "Przekonywanie na podstawie Pism — kanał YouTube",
    description:
      "Rozważania biblijne, chronologiczne czytanie Biblii, audiobooki i muzyka chrześcijańska. Kanał YouTube „Przekonywanie na podstawie Pism” Krzysztofa Radzimskiego.",
    url: "https://przekonywanie.pl",
  },
};

export type Site = typeof site;
