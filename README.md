# Przekonywanie na podstawie Pism

Strona promująca kanał YouTube **[@przekonywanie](https://www.youtube.com/@przekonywanie)** —
chronologiczne czytanie Biblii, rozważania, audiobooki i muzyka chrześcijańska.

Filmy z playlist są pobierane na żywo przez **InnerTube** (prywatne API YouTube),
a najnowsze wpisy z bloga przez publiczne API WordPress.com — bez kluczy API i bez limitów Data API.

## Stos technologiczny

- **Next.js 15** (App Router) z `output: 'export'` → w pełni statyczna strona (`out/`)
- **Cloudflare Pages** — hosting statyczny
- **Cloudflare Pages Functions** (`functions/`) — lekkie proxy na brzegu sieci (edge):
  pobierają dane z InnerTube / WordPress i cache'ują je w `caches.default`
- Ręcznie pisany CSS z custom properties (bez Tailwind), self-hostowany font **Gentium Plus** (woff2)
- Brak bazy danych, brak backendu do utrzymania

Dlaczego proxy na edge? InnerTube nie zwraca nagłówków CORS, więc nie da się go wołać z przeglądarki.
Pages Functions wołają je po stronie serwera i cache'ują wynik.

## Struktura

```
app/                      # Next.js App Router (layout, strona, globalny CSS)
components/                # Komponenty React (Hero, Playlists, Lightbox, Blog, …)
content/site.ts           # ⚙️ CAŁA EDYTOWALNA TREŚĆ — teksty, linki, playlisty
lib/client.ts             # Typy + fetchery do /api/* + helpery (sierotki, daty)
functions/
  _shared/                # InnerTube + helpery HTTP (nie są routami — prefiks "_")
  api/
    channel.ts            # GET /api/channel        — dane kanału (avatar, opis)
    playlist/[id].ts      # GET /api/playlist/:id    — filmy z playlisty
    playlists.ts          # GET /api/playlists       — wszystkie playlisty kanału
    blog.ts               # GET /api/blog            — wpisy z WordPress
public/
  _routes.json            # mówi Cloudflare, że tylko /api/* uruchamia Functions
  fonts/ logo.svg hero.mp4 background.jpg download/…
```

## Edycja treści

Wszystkie teksty, linki, wyróżnione playlisty i SEO są w **[`content/site.ts`](content/site.ts)**.
Tam zmieniasz bio, tagline, listę zakładek z playlistami itd. — bez dotykania komponentów.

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

Każdy endpoint cache'uje odpowiedź na brzegu (`caches.default`):
playlisty ~30 min, kanał/blog/lista playlist ~60 min. Dzięki temu InnerTube nie jest wołane przy każdej wizycie.
