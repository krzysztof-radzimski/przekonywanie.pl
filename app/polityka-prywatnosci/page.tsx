import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/content/site";
import Brand from "@/components/Brand";
import Footer from "@/components/Footer";
import CookieSettingsButton from "@/components/CookieSettingsButton";

export const metadata: Metadata = {
  title: `Polityka prywatności — ${site.brand.fullName}`,
  description:
    "Polityka prywatności i informacja o plikach cookie serwisu Przekonywanie na podstawie Pism.",
  robots: { index: true, follow: true },
};

const mail = site.legal.contactEmail;

export default function PrivacyPolicy() {
  return (
    <>
      <header className="subhead">
        <div className="container subhead__bar">
          <Link className="subhead__brand" href="/" aria-label={site.brand.fullName}>
            <Brand />
          </Link>
          <Link className="link" href="/">
            ← Strona główna
          </Link>
        </div>
      </header>

      <main id="main" className="section section--light" tabIndex={-1}>
        <div className="container">
          <article className="legal">
            <p className="eyebrow">Dokument</p>
            <h1 className="legal__title">Polityka prywatności</h1>
            <p className="legal__updated">Ostatnia aktualizacja: {site.legal.updated}</p>

            <p>
              Niniejsza polityka opisuje, w jaki sposób w serwisie{" "}
              <strong>{site.brand.fullName}</strong> (dalej „Serwis”) przetwarzane są dane oraz jakie
              technologie (pliki cookie i podobne) są wykorzystywane. Serwis jest stroną informacyjną
              promującą kanał YouTube i publikującą artykuły. Korzystanie z serwisu nie wymaga
              zakładania konta ani logowania.
            </p>

            <h2>1. Administrator danych</h2>
            <p>
              Administratorem danych jest Krzysztof Radzimski, twórca kanału „Przekonywanie na
              podstawie Pism”. Kontakt w sprawach prywatności:{" "}
              <a className="link" href={`mailto:${mail}`}>
                {mail}
              </a>
              .
            </p>

            <h2>2. Jakie dane przetwarzamy</h2>
            <p>
              Serwis nie zawiera formularzy i nie zbiera danych osobowych podawanych dobrowolnie
              (np. imienia, adresu e-mail). Podczas zwykłego korzystania ze strony — jak w przypadku
              każdego serwera i sieci CDN — automatycznie przetwarzane są dane techniczne niezbędne do
              dostarczenia strony i zapewnienia bezpieczeństwa: adres IP, typ i wersja przeglądarki,
              system operacyjny, data i godzina żądania oraz adres odsyłający. Dane te przetwarza nasz
              dostawca hostingu (Cloudflare) w jego logach technicznych.
            </p>

            <h2>3. Podstawy prawne</h2>
            <ul>
              <li>
                <strong>Art. 6 ust. 1 lit. f RODO</strong> (prawnie uzasadniony interes) — zapewnienie
                działania, bezpieczeństwa i prawidłowego wyświetlania Serwisu (dane techniczne, cookies
                niezbędne).
              </li>
              <li>
                <strong>Art. 6 ust. 1 lit. a RODO</strong> (zgoda) — wczytanie osadzonego odtwarzacza
                YouTube oraz związane z nim pliki cookie Google.
              </li>
            </ul>

            <h2>4. Pliki cookie i podobne technologie</h2>
            <p>
              Serwis <strong>nie używa</strong> własnych narzędzi analitycznych ani marketingowych
              (np. Google Analytics, pikseli reklamowych). Stosujemy następujące kategorie:
            </p>
            <div className="legal__tablewrap">
              <table className="legal__table">
                <thead>
                  <tr>
                    <th>Nazwa / technologia</th>
                    <th>Cel</th>
                    <th>Kategoria · podstawa</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <code>cookie-consent-v1</code> (pamięć lokalna przeglądarki)
                    </td>
                    <td>Zapamiętanie Twojej decyzji dotyczącej cookies.</td>
                    <td>Niezbędne · uzasadniony interes</td>
                  </tr>
                  <tr>
                    <td>Techniczne cookie Cloudflare (np. ochrona przed botami)</td>
                    <td>Bezpieczeństwo i dostarczenie strony.</td>
                    <td>Niezbędne · uzasadniony interes</td>
                  </tr>
                  <tr>
                    <td>Cookie Google/YouTube (np. VISITOR_INFO1_LIVE, YSC)</td>
                    <td>
                      Ustawiane przez osadzony odtwarzacz dopiero po Twojej zgodzie i odtworzeniu
                      filmu (funkcjonalne/statystyczne/marketingowe Google).
                    </td>
                    <td>Opcjonalne · zgoda</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>
              Odtwarzacz łączy się z serwerami Google dopiero po wybraniu filmu lub playlisty.
              Jeśli nie masz jeszcze zapisanej decyzji, kliknięcie odtwarzania pozwala wczytać
              tylko wybrany materiał i może spowodować zapis plików cookie przez YouTube.
              Serwis nie zapamiętuje tego kliknięcia jako zgody na kolejne materiały.
            </p>
            <p>
              Wybór „Tylko niezbędne” oznacza, że przed każdym odtworzeniem poprosimy Cię
              o osobne potwierdzenie. Możesz wtedy zezwolić na odtworzenie jednego materiału
              bez zmiany ustawień. Opcja „Zezwól zawsze” zapamiętuje zgodę na kolejne odtworzenia.
              Zgodę możesz w każdej chwili zmienić
              przyciskiem{" "}
              <CookieSettingsButton className="link link--btn">
                „Ustawienia plików cookie”
              </CookieSettingsButton>{" "}
              (w stopce) lub w ustawieniach przeglądarki.
            </p>

            <h2>5. Treści osadzone i odbiorcy danych</h2>
            <p>
              W Serwisie wyświetlane są treści pochodzące z zewnętrznych usług. Wczytując je, Twoja
              przeglądarka łączy się z serwerami tych dostawców (co przekazuje m.in. adres IP):
            </p>
            <ul>
              <li>
                <strong>Google Ireland Ltd. / YouTube</strong> — osadzone filmy (w trybie rozszerzonej
                prywatności <code>youtube-nocookie.com</code>, wczytywane po zgodzie) oraz miniatury
                filmów (<code>i.ytimg.com</code>).{" "}
                <a className="link" href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
                  Polityka Google
                </a>
                .
              </li>
              <li>
                <strong>Cloudflare, Inc.</strong> — hosting i sieć CDN.{" "}
                <a className="link" href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer">
                  Polityka Cloudflare
                </a>
                .
              </li>
            </ul>
            <p>
              Część z tych podmiotów ma siedzibę poza Europejskim Obszarem Gospodarczym (USA).
              Przekazywanie danych odbywa się na podstawie standardowych klauzul umownych oraz programu
              Data Privacy Framework.
            </p>

            <h2>6. Okres przechowywania</h2>
            <p>
              Dane techniczne w logach przechowywane są przez naszego dostawcę hostingu zgodnie z jego
              polityką (zwykle krótkoterminowo, w celach bezpieczeństwa). Twoja decyzja o cookies
              przechowywana jest w pamięci lokalnej przeglądarki do czasu jej zmiany lub wyczyszczenia
              danych przeglądarki.
            </p>

            <h2>7. Twoje prawa</h2>
            <p>W zakresie, w jakim przetwarzamy Twoje dane osobowe, przysługuje Ci prawo do:</p>
            <ul>
              <li>dostępu do danych oraz uzyskania ich kopii;</li>
              <li>sprostowania, usunięcia lub ograniczenia przetwarzania;</li>
              <li>wniesienia sprzeciwu wobec przetwarzania;</li>
              <li>przenoszenia danych;</li>
              <li>cofnięcia zgody w dowolnym momencie (bez wpływu na zgodność z prawem wcześniejszego przetwarzania);</li>
              <li>
                wniesienia skargi do Prezesa Urzędu Ochrony Danych Osobowych (
                <a className="link" href="https://uodo.gov.pl" target="_blank" rel="noopener noreferrer">
                  uodo.gov.pl
                </a>
                ).
              </li>
            </ul>

            <h2>8. Zmiany polityki</h2>
            <p>
              Polityka może być aktualizowana wraz z rozwojem Serwisu lub zmianą przepisów. Aktualna
              wersja jest zawsze dostępna pod tym adresem, z datą ostatniej aktualizacji u góry.
            </p>

            <h2>9. Kontakt</h2>
            <p>
              W sprawach dotyczących prywatności i danych napisz na:{" "}
              <a className="link" href={`mailto:${mail}`}>
                {mail}
              </a>
              .
            </p>
          </article>
        </div>
      </main>

      <Footer />
    </>
  );
}
