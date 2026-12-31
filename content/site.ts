// ─────────────────────────────────────────────────────────────────────────
//  EDYTOWALNA TREŚĆ STRONY
//  Wszystkie teksty, linki i playlisty w jednym miejscu — zmieniaj tutaj.
// ─────────────────────────────────────────────────────────────────────────

export interface FeaturedPlaylist {
  id: string;
  name: string;
  blurb: string;
  cover: string;
}

const music: FeaturedPlaylist = {
  id: "PLiPYfFdHZSWf7f8ImvqsjJ_0jeksb4cEQ",
  name: "Muzyka chrześcijańska",
  cover: "/images/music.webp",
  blurb: "Uwielbienie i pieśni.",
};

export const site = {
  channelId: "UCYdJWS-hVoik3q1G7MOT9vg",
  handle: "@przekonywanie",
  youtubeUrl: "https://www.youtube.com/@przekonywanie",
  youtubeSubscribeUrl: "https://www.youtube.com/@przekonywanie?sub_confirmation=1",
  blogUrl: "/blog/",

  brand: {
    logo: "/logo-transparent.svg",
    smallLogo: "/logo-small.svg",
    name: "Przekonywanie",
    nameAccent: "na podstawie Pism",
    fullName: "Przekonywanie na podstawie Pism",
  },

  hero: {
    description: "Codzienne czytanie Biblii, rozważania o wierze i odpowiedzi na pytania o trudne fragmenty Pisma.",
    primaryCta: "Najnowszy odcinek",
    secondaryCta: "Kanał YouTube",
    pauseBackground: "Wstrzymaj film w tle",
    playBackground: "Odtwórz film w tle",
    trailer: {
      id: "VPOJ7QAwa8U",
      title: "Zwiastun kanału",
      lengthText: "1:44",
      thumbnail: "/images/channel-trailer.webp",
    },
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
    pages: [
      { slug: "biblistyka", label: "Biblistyka" },
      { slug: "droga-wiary", label: "Droga wiary" },
      { slug: "informacje", label: "Informacje" },
      { slug: "wyznanie-wiary", label: "Wyznanie wiary" },
    ],
  },

  music,
  playlists: {
    title: "Serie na kanale",
    latest: "Najnowsze odcinki",
    allTabLabel: "Wszystkie playlisty",
    allOnYouTube: "Zobacz na YouTube",
    showMore: "Pokaż więcej odcinków",
    // Kolejność okładek na stronie głównej. Lista publicznych serii pochodzi z kanału.
    featured: [
      {
        id: "PLiPYfFdHZSWe_EBaIYoS-8_tP0ubDOHTS",
        name: "Chronologiczne czytanie Biblii",
        cover: "/images/scripture.webp",
        blurb: "Całe Pismo po kolei, dzień po dniu.",
      },
      {
        id: "PLiPYfFdHZSWeg8gnkFkJ3BV-w-7iITb3v",
        name: "Wędrówka Pielgrzyma",
        cover: "/images/pilgrim.webp",
        blurb: "Ponadczasowa alegoria Johna Bunyana.",
      },
      {
        id: "PLiPYfFdHZSWehqoSwmkI-Pt5rqgFwl1kf",
        name: "Podstawy wiary",
        cover: "/images/faith.webp",
        blurb: "Fundamenty chrześcijańskiej wiary.",
      },
      {
        id: "PLiPYfFdHZSWdrRDVqKl38MbMqRwzehICj",
        name: "Trudne fragmenty Biblii",
        cover: "/images/scholar.webp",
        blurb: "Wyjaśnienia niełatwych miejsc Pisma.",
      },
      {
        id: "PLiPYfFdHZSWdifQ3cSyOFeLOW_Mi-v7EE",
        name: "Rozważania biblijne",
        cover: "/images/garden.webp",
        blurb: "Medytacje nad Słowem.",
      },
      music,
    ] as FeaturedPlaylist[],
  },

  readingPlan: {
    eyebrow: "Do pobrania",
    title: "Chronologiczny plan czytania Biblii",
    description:
      "Czytaj codziennie Pismo Święte w przekładzie Edycji św. Pawła, zgodnie z chronologicznym planem. Pobierz i wydrukuj listę na każdy dzień.",
    cta: "Pobierz plan (PDF)",
    file: "/download/Chronologiczny-plan-czytania-Biblii.pdf",
  },

  blog: {
    name: "Wierzę więc jestem",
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
    updated: "19 grudnia 2026",
  },

  nav: [
    { label: "Serie", href: "/#serie" },
    { label: "Odcinki", href: "/#odcinki" },
    { label: "Plan czytania", href: "/#plan" },
    { label: "Blog", href: "/blog/" },
    { label: "O kanale", href: "/#o-kanale" },
    { label: "Muzyka", href: "/#muzyka" },
  ],

  seo: {
    title: "Przekonywanie na podstawie Pism — kanał YouTube",
    description:
      "Rozważania biblijne, chronologiczne czytanie Biblii, audiobooki i muzyka chrześcijańska. Kanał YouTube „Przekonywanie na podstawie Pism” Krzysztofa Radzimskiego.",
    url: "https://przekonywanie.pl",
  },
};

export type Site = typeof site;
