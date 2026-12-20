# Przekonywanie na podstawie Pism

Strona promująca kanał YouTube **[@przekonywanie](https://www.youtube.com/@przekonywanie)** —
chronologiczne czytanie Biblii, rozważania, audiobooki i muzyka chrześcijańska.

Filmy i publiczne playlisty są pobierane przez **InnerTube**. Wpisy i podstrony bloga są
generowane podczas budowania witryny z plików w `content/blog/`.

## Stos technologiczny

- **Next.js 15** (App Router) z `output: 'export'` → w pełni statyczna strona (`out/`)
- **Cloudflare Pages** — hosting statyczny
- **Cloudflare Pages Functions** (`functions/`) — proxy pobierające dane z InnerTube
  i zapisujące je w `caches.default`
- Ręcznie pisany CSS z custom properties (bez Tailwind), self-hostowany font **Gentium Plus** (woff2)
- Brak bazy danych, brak backendu do utrzymania

Dlaczego proxy na edge? InnerTube nie zwraca nagłówków CORS, więc nie da się go wołać z przeglądarki.
Pages Functions wołają je po stronie serwera i cache'ują wynik.

## Struktura

```
app/                      # Next.js App Router (layout, strona, globalny CSS)
components/               # Komponenty React (Channel, Hero, Playlists, Lightbox, Blog, …)
content/site.ts           # Teksty, linki i playlisty strony głównej
content/blog/posts/       # Artykuły bloga
content/blog/pages/       # Podstrony informacyjne bloga
lib/client.ts             # Typy + fetchery do /api/* + helpery (sierotki, daty)
functions/
  _shared/                # InnerTube + helpery HTTP (nie są routami — prefiks "_")
  api/
    channel.ts            # GET /api/channel        — dane kanału (avatar, opis)
    playlist/[id].ts      # GET /api/playlist/:id    — filmy z playlisty
    playlists.ts          # GET /api/playlists       — wszystkie playlisty kanału
public/
  _routes.json            # mówi Cloudflare, że tylko /api/* uruchamia Functions
  blog-media/             # Okładki, zdjęcia i dokumenty bloga
  images/                 # Panoramy, baner do udostępniania i okładki serii
  logo-transparent.svg    # Pełny znak kanału
  logo-small.svg          # Ikona karty i znak w nagłówku oraz stopce
  fonts/ banner.png download/…
```

## Edycja treści

Teksty strony głównej, linki, wyróżnione playlisty i podstawowe SEO są w [content/site.ts](content/site.ts).
W `playlists.featured` kolejność wpisów wyznacza kolejność okładek. Pole `cover` wskazuje
lokalny plik w `public/images/`. Zobacz [opis ilustracji i polecenia do ich odtworzenia](docs/artwork.md).

Zwiastun ustawisz w `hero.trailer`. W polu `id` podaj identyfikator filmu z YouTube,
w `thumbnail` ścieżkę do miniatury, a w `lengthText` czas trwania.
Wpis `music` określa playlistę wśród serii oraz w sekcji „Muzyka” przed stopką.
Strona pobiera jej utwory przy zbliżeniu do sekcji lub po wybraniu serii.

Lokalny film `public/Outro-CCB-Swiatlo.mp4` służy wyłącznie jako wzór oprawy graficznej.
Git go pomija, a po `npm run build` skrypt `postbuild` usuwa z eksportu tylko kopię filmu
w `out/`. Oryginał pozostaje w `public/`.

Przycisk „Najnowszy odcinek” i wyszukiwarka korzystają z tej samej listy filmów kanału.
Wyszukiwanie obejmuje tytuły zwrócone przez API. Link w wynikach pozwala szukać dalej
na YouTube. Po wybraniu serii strona pobiera jej odcinki i odświeża je w tle.
Odtwarzacz YouTube ładuje się po kliknięciu filmu lub playlisty. Bez zapisanej decyzji
kliknięcie dotyczy tylko wybranego materiału. Po wyborze „Tylko niezbędne” strona prosi
o dodatkowe potwierdzenie, które nie zmienia ustawień. Jeśli API jest niedostępne,
pozostają bezpośrednie odnośniki do filmów kanału i wyróżnionych playlist.

Nowy wpis dodasz jako plik Markdown w `content/blog/posts/`. Nazwa pliku bez rozszerzenia
staje się adresem wpisu. Dla `moj-wpis.md` adresem będzie `/blog/moj-wpis/`.

```markdown
---
title: "Tytuł artykułu"
date: "2026-01-15"
description: "Zajawka wpisu widoczna w archiwum i na stronie głównej."
categories:
  - "Rozważania biblijne"
---

Treść artykułu w Markdownie.
```

Wymagane są tytuł i data. Okładkę dodasz przez pola `image` i `imageAlt`. Plik umieść
w `public/blog-media/` i wpisz w `image` adres zaczynający się od `/blog-media/`.
Podstrony dodawaj w `content/blog/pages/`. Pliki HTML po migracji mają ten sam nagłówek
z metadanymi. Next.js generuje archiwum, kategorie i mapę witryny przy każdym `npm run build`.

## Uruchomienie lokalne

```bash
npm install

# Podgląd produkcyjny (statyka + Functions razem, jak na Cloudflare):
npm run preview        # = next build + wrangler pages dev out  →  http://127.0.0.1:8788

# Sam frontend (szybki dev, BEZ /api/* — karty filmów się nie załadują):
npm run dev            # http://localhost:3000
```

> InnerTube działa tylko przez Pages Functions, więc do testu kart filmów używaj `npm run preview`.

## Deploy na Cloudflare Pages

**Wariant A — z linii poleceń (Wrangler):**

```bash
npm run deploy         # = next build + wrangler pages deploy out
```

**Wariant B — integracja z Git (zalecane):**

W panelu Cloudflare Pages utwórz projekt z repozytorium i ustaw:

| Ustawienie | Wartość |
|---|---|
| Framework preset | None / Next.js (Static HTML Export) |
| Build command | `npm run build` |
| Build output directory | `out` |

Katalog `functions/` w katalogu głównym jest wykrywany automatycznie i kompilowany do edge-routów.
`public/_routes.json` gwarantuje, że tylko `/api/*` uruchamia Functions — reszta to czysta statyka.

## Cache

Cloudflare Pages przechowuje listy filmów i spis playlist przez minutę, a opis kanału przez godzinę.
Po zmianie playlisty w YouTube nie trzeba ponownie publikować strony. Widoczna karta co minutę
sprawdza najnowsze filmy, wybraną serię, spis playlist i już wczytaną muzykę. Po powrocie
do karty sprawdza je ponownie. W razie problemów z YouTube serwer może skorzystać z ostatniej
poprawnej kopii przechowywanej do 7 dni.

Testy odświeżania i kopii zapasowej uruchomisz poleceniem `node --test tests/playlist-refresh.test.mjs` (Node.js 24).
