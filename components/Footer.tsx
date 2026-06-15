import { site } from "@/content/site";
import CookieSettingsButton from "@/components/CookieSettingsButton";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__glow" />
      <div className="container">
        <div className="footer__grid">
          <div className="footer__brand">
            <div className="footer__brand-top">
              <img src="/logo.svg" alt="" width={44} height={44} />
              <span className="footer__brand-name">{site.brand.fullName}</span>
            </div>
            <p className="footer__mission">{site.footer.mission}</p>
          </div>

          <nav className="footer__col" aria-label="Stopka — nawigacja">
            <h4>Nawigacja</h4>
            {site.nav.map((n) => (
              <a key={n.href} href={n.href}>
                {n.label}
              </a>
            ))}
          </nav>

          <div className="footer__col">
            <h4>Połącz się</h4>
            <a href={site.youtubeUrl} target="_blank" rel="noopener noreferrer">
              YouTube
            </a>
            <a href={site.blogUrl} target="_blank" rel="noopener noreferrer">
              Blog WordPress
            </a>
            <a href={site.youtubeSubscribeUrl} target="_blank" rel="noopener noreferrer">
              Subskrybuj
            </a>
          </div>
        </div>
      </div>

      <div className="footer__bottom">
        <div className="container footer__bottom-row">
          <p>{site.footer.copyright}</p>
          <p className="footer__legal">
            <a href={site.legal.privacyUrl}>{site.footer.privacy}</a>
            <span className="footer__legal-sep" aria-hidden="true">·</span>
            <CookieSettingsButton className="footer__linkbtn">
              {site.footer.cookieSettings}
            </CookieSettingsButton>
          </p>
        </div>
      </div>
    </footer>
  );
}
