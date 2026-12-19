import Link from "next/link";
import { site } from "@/content/site";

export default function NotFound() {
  return (
    <main className="section section--light not-found">
      <div className="container">
        <div className="section-head section-head--center">
          <img src={site.brand.logo} alt={site.brand.fullName} width={96} height={96} />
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
