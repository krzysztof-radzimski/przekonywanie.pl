"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { site } from "@/content/site";
import type { BlogPreview } from "@/lib/blog";
import { foldText } from "@/lib/client";
import BlogCards from "./BlogCards";
import { ChevronIcon, CloseIcon, SearchIcon } from "./Icons";

type Category = { name: string; href: string; current: boolean; count: number };
type Props = { posts: BlogPreview[]; categories: Category[] };

const PAGE_SIZE = 12;

function Topics({ categories }: { categories: Category[] }) {
  const popular = [...categories].sort((a, b) => b.count - a.count).slice(0, 3);
  const current = categories.find(item => item.current);

  const topicLink = (item: Category) => (
    <Link href={item.href} prefetch={false} aria-current={item.current ? "page" : undefined}>
      {item.name}
    </Link>
  );

  return (
    <nav className="topics" aria-label="Kategorie wpisów">
      <Link href={site.blogUrl} aria-current={current ? undefined : "page"}>Wszystkie wpisy</Link>
      {popular.map(item => <span key={item.href}>{topicLink(item)}</span>)}
      {categories.length > 0 && (
        <details
          className={current && !popular.includes(current) ? "topics__more is-active" : "topics__more"}
          onToggle={event => {
            if (event.currentTarget.open) {
              event.currentTarget.querySelector("ul")?.scrollIntoView({ block: "nearest", behavior: "instant" });
            }
          }}
          onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
          }}
          onKeyDown={event => {
            if (event.key === "Escape" && event.currentTarget.open) {
              event.currentTarget.open = false;
              event.currentTarget.querySelector("summary")?.focus();
            }
          }}
        >
          <summary>Kategorie <ChevronIcon /></summary>
          <ul>
            {categories.map(item => (
              <li key={item.href}>
                {topicLink(item)}
                <span aria-hidden="true">{item.count}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </nav>
  );
}

export default function BlogArchiveSearch({ posts, categories }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  // Statyczny HTML zawiera wszystkie odnośniki, również dla czytelników bez JavaScriptu.
  const [page, setPage] = useState<number | null>(null);
  const term = foldText(query.trim());

  useEffect(() => {
    function restore() {
      const params = new URLSearchParams(location.search);
      const number = Number(params.get("page"));
      setPage(Number.isSafeInteger(number) && number > 0 ? number : 1);
      setQuery(params.get("q") ?? "");
    }
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);

  function change(text: string, nextPage = 1) {
    setQuery(text);
    setPage(nextPage);
    const url = new URL(location.href);
    if (text.trim()) url.searchParams.set("q", text.trim());
    else url.searchParams.delete("q");
    if (nextPage > 1) url.searchParams.set("page", String(nextPage));
    else url.searchParams.delete("page");
    window.history.replaceState(null, "", url);
  }

  function clearSearch() {
    change("");
    input.current?.focus();
  }

  const filtered = useMemo(() => {
    if (!term) return posts;
    const words = term.split(/\s+/);
    return posts.filter(post => {
      const key = foldText([post.title, post.description, post.author, ...post.categories].join(" "));
      return words.every(word => key.includes(word));
    });
  }, [term, posts]);
  const limit = page === null ? filtered.length : page * PAGE_SIZE + (term ? 0 : 1);
  const visible = filtered.slice(0, limit);

  return (
    <>
      <div className="blog-toolbar">
        <Topics categories={categories} />
        <div className="searchbar" role="search">
          <SearchIcon className="searchbar__icon" />
          <input
            id="szukaj-wpisu"
            type="text"
            inputMode="search"
            ref={input}
            className="searchbar__input"
            placeholder={categories.some(item => item.current) ? "Szukaj w kategorii…" : "Szukaj na blogu…"}
            aria-label="Szukaj w tytułach, opisach, autorach i kategoriach"
            value={query}
            onChange={event => change(event.target.value)}
          />
          {query && (
            <button type="button" className="searchbar__clear" aria-label="Wyczyść wyszukiwanie" onClick={clearSearch}>
              <CloseIcon />
            </button>
          )}
        </div>
      </div>
      <div ref={results}>
        <p role="status" className="blog-result">
          {term && (filtered.length ? `Liczba wyników dla „${query.trim()}” — ${filtered.length}` : `Brak wyników dla „${query.trim()}”.`)}
        </p>
        {visible.length > 0 ? (
          <BlogCards entries={visible} archive featureFirst={!term} />
        ) : term ? (
          <button type="button" className="link" onClick={clearSearch}>
            Wyczyść wyszukiwanie
          </button>
        ) : <p>Na razie brakuje wpisów w archiwum.</p>}
        {limit < filtered.length && (
          <div className="blog-more">
            <span>{limit} z {filtered.length}</span>
            <button type="button" className="btn btn--ghost" onClick={event => {
              change(query, (page ?? 1) + 1);
              if (event.detail === 0) {
                requestAnimationFrame(() => results.current?.querySelectorAll<HTMLAnchorElement>(".blog-card")[limit]?.focus());
              }
            }}>
              Pokaż więcej wpisów <ChevronIcon />
            </button>
          </div>
        )}
      </div>
    </>
  );
}
