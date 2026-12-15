import Link from "next/link";

export default function NotFound() {
  return (
    <main className="section section--light not-found">
      <div className="container">
        <div className="section-head section-head--center">
          <p className="eyebrow">Błąd 404</p>
          <h1 className="section__title">Nie znaleziono strony</h1>
        </div>
        <div className="center">
          <Link className="btn btn--gold" href="/">Strona główna</Link>
        </div>
      </div>
    </main>
  );
}
